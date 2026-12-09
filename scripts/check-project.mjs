#!/usr/bin/env node
/**
 * 小程序工程结构校验。
 *
 * 微信开发者工具的真实编译需要 AppID 与 GUI，CI 里跑不了，
 * 因此这里覆盖那些「不打开 IDE 也能抓到」的常见错误：
 *   1. app.json / 各页面 JSON 是否合法 JSON
 *   2. app.json.pages 里每个页面是否齐备 .js/.ts + .json + .wxml + .wxss
 *   3. usingComponents 引用的组件是否真实存在（且带 .json / .wxml）
 *   4. tabBar.list 的 pagePath 是否在 pages 中声明
 *   5. WXML 标签是否闭合、WXSS 花括号是否配对
 */

import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs'
import { join, dirname, resolve, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const MINIPROGRAM_ROOT = join(ROOT, 'miniprogram')

const errors = []
const warnings = []

function fail(file, message) {
  errors.push(`${relative(ROOT, file)}: ${message}`)
}

function warn(file, message) {
  warnings.push(`${relative(ROOT, file)}: ${message}`)
}

function readJson(file) {
  try {
    return JSON.parse(readFileSync(file, 'utf8'))
  } catch (error) {
    fail(file, `JSON 解析失败 - ${error.message}`)
    return null
  }
}

function walk(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) {
      if (entry === 'node_modules' || entry === 'miniprogram_npm') continue
      walk(full, out)
    } else {
      out.push(full)
    }
  }
  return out
}

/** 去掉 {{ }} 插值内容，避免表达式里的尖括号干扰标签解析 */
function stripInterpolations(source) {
  return source.replace(/\{\{[\s\S]*?\}\}/g, '')
}

function checkWxml(file) {
  const source = stripInterpolations(readFileSync(file, 'utf8'))
  const tagPattern = /<(\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^>])*?)(\/?)>/g
  const stack = []
  let match

  // 粗略跳过注释
  const withoutComments = source.replace(/<!--[\s\S]*?-->/g, '')

  while ((match = tagPattern.exec(withoutComments)) !== null) {
    const [, closing, name, , selfClosing] = match
    if (selfClosing === '/' || name.toLowerCase() === 'wxs') continue
    if (closing === '/') {
      const top = stack.pop()
      if (top !== name) {
        fail(
          file,
          `标签未正确闭合：期望 </${top ?? '?'}>，实际 </${name}> 于第 ${lineOf(withoutComments, match.index)} 行`,
        )
        return
      }
    } else {
      stack.push(name)
    }
  }

  if (stack.length > 0) {
    fail(file, `存在未闭合标签：<${stack.join('>, <')}>`)
  }
}

function lineOf(source, index) {
  return source.slice(0, index).split('\n').length
}

function checkWxss(file) {
  const source = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
  let depth = 0
  for (const char of source) {
    if (char === '{') depth += 1
    if (char === '}') depth -= 1
    if (depth < 0) {
      fail(file, '出现多余的 }')
      return
    }
  }
  if (depth !== 0) {
    fail(file, `花括号不配对，缺少 ${depth} 个 }`)
  }
}

function checkPageFiles(pagePath) {
  const base = join(MINIPROGRAM_ROOT, pagePath)
  const hasScript = existsSync(`${base}.js`) || existsSync(`${base}.ts`)
  if (!hasScript) fail(join(MINIPROGRAM_ROOT, `${pagePath}.ts`), '缺少页面脚本（.ts 或 .js）')
  for (const ext of ['json', 'wxml', 'wxss']) {
    if (!existsSync(`${base}.${ext}`)) fail(`${base}.${ext}`, '缺少页面文件')
  }
}

function checkUsingComponents(jsonFile, config) {
  const using = config.usingComponents ?? {}
  for (const [name, refPath] of Object.entries(using)) {
    const target = refPath.startsWith('/')
      ? join(MINIPROGRAM_ROOT, refPath)
      : resolve(dirname(jsonFile), refPath)
    for (const ext of ['json', 'wxml', 'ts']) {
      if (!existsSync(`${target}.${ext}`) && !(ext === 'ts' && existsSync(`${target}.js`))) {
        fail(
          jsonFile,
          `usingComponents["${name}"] 指向的组件缺少 ${relative(ROOT, `${target}.${ext}`)}`,
        )
      }
    }
    const componentJson = `${target}.json`
    if (existsSync(componentJson)) {
      const parsed = readJson(componentJson)
      if (parsed && parsed.component !== true) {
        fail(componentJson, '被引用的自定义组件必须在自身 json 中声明 "component": true')
      }
    }
  }
}

function main() {
  const appJsonPath = join(MINIPROGRAM_ROOT, 'app.json')
  const appJson = readJson(appJsonPath)
  if (!appJson) {
    console.error(errors.join('\n'))
    process.exit(1)
  }

  const pages = appJson.pages ?? []
  if (pages.length === 0) fail(appJsonPath, 'pages 不能为空')

  for (const page of pages) {
    checkPageFiles(page)
    const pageJsonPath = join(MINIPROGRAM_ROOT, `${page}.json`)
    if (existsSync(pageJsonPath)) {
      const pageJson = readJson(pageJsonPath)
      if (pageJson) checkUsingComponents(pageJsonPath, pageJson)
    }
  }

  for (const item of appJson.tabBar?.list ?? []) {
    if (!pages.includes(item.pagePath)) {
      fail(appJsonPath, `tabBar 中的 ${item.pagePath} 未在 pages 中声明`)
    }
    if (!item.text) warn(appJsonPath, `tabBar 中 ${item.pagePath} 缺少 text`)
    for (const key of ['iconPath', 'selectedIconPath']) {
      const rel = item[key]
      if (!rel) continue
      if (!existsSync(join(MINIPROGRAM_ROOT, rel))) {
        fail(appJsonPath, `tabBar 的 ${key} 指向不存在的文件 ${rel}`)
      }
    }
  }

  if (appJson.renderer === 'skyline' && appJson.window?.navigationStyle !== 'custom') {
    fail(appJsonPath, 'Skyline 渲染下必须使用 "navigationStyle": "custom"（不支持原生导航栏）')
  }
  if (appJson.renderer === 'skyline') {
    const skyline = appJson.rendererOptions?.skyline
    if (!skyline?.disableABTest) {
      warn(
        appJsonPath,
        '未设置 rendererOptions.skyline.disableABTest，线上会被 ABTest 分流到 WebView',
      )
    }
    if (!skyline?.sdkVersionEnd && !skyline?.iosVersionEnd) {
      warn(appJsonPath, '未设置 skyline.sdkVersionEnd，新版本基础库可能不会生效')
    }
  }

  for (const file of walk(MINIPROGRAM_ROOT)) {
    if (file.endsWith('.json')) readJson(file)
    if (file.endsWith('.wxml')) checkWxml(file)
    if (file.endsWith('.wxss')) checkWxss(file)
  }

  for (const message of warnings) console.warn(`warn  ${message}`)
  if (errors.length > 0) {
    for (const message of errors) console.error(`error ${message}`)
    console.error(`\n✖ 结构校验失败，共 ${errors.length} 处问题`)
    process.exit(1)
  }
  console.log(`✔ 结构校验通过（${pages.length} 个页面，${walk(MINIPROGRAM_ROOT).length} 个文件）`)
}

main()
