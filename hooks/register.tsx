import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { SCENE } from './scene.js'

// Pale blue-grey paper by day, deep night blue after dark.
const { theme } = makeColors({
  label: 'Ski sketch',
  roles: { accent: '#3b6ea5', danger: '#b8453a', success: '#3f7d5a', warning: '#a8761a', pro: '#6b5a9e' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#e9eef2',
        'surface-1': '#f0f4f7',
        'surface-2': '#f6f8fa',
        'text-primary': '#1c2833',
        'text-secondary': '#41505e',
        'text-muted': '#566574',
      },
    },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0c1530',
        'surface-1': '#111c3a',
        'surface-2': '#162345',
        'surface-3': '#1a2850',
        'text-primary': '#e8eef8',
        'text-secondary': '#bccadf',
        'text-muted': '#9aabc4',
      },
    },
  },
})

// A plain test picture: bright stripes and a circle, no animation.
const TEST_SCENE =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">' +
  '<rect width="1600" height="1000" fill="#ffd9a0"/>' +
  '<path d="M0 700L400 300L800 650L1200 250L1600 600V1000H0Z" fill="#7aa7d9"/>' +
  '<circle cx="1300" cy="200" r="90" fill="#e85d5d"/></svg>'

const LOOK: ThemeSetArgs = {
  colors: theme,
  // Frosted panels keep text readable over the scene.
  backdrop: { scene: 'ski', glass: { blur: 0, opacity: 0.45 } },
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'ski',
      description: 'Ski sketch theme: /ski on or /ski off',
    })
    const set = await $.theme.set(LOOK)

    if (!set.isDrawn) {
      $.ui.status(set.reason)
    }

    return next(e)
  })

  on('command.run', { command: 'ski' }, async ($, e) => {
    const arg = String((e as { args?: unknown }).args ?? '').trim().toLowerCase()

    if (arg === 'test') {
      const test = await $.theme.set({ colors: theme, backdrop: { scene: 'ski-test', glass: false } })

      return { text: `Test picture set (orange sky, blue mountains, red sun). Drawn: ${test.isDrawn}. Use /ski on to go back.` }
    }

    if (arg === 'off') {
      await $.theme.clear()

      return { text: 'Ski theme off. Type /ski on to bring it back.' }
    }
    const set = await $.theme.set(LOOK)

    if (!set.isDrawn) {
      return { text: `Ski theme set, but this window does not draw it: ${set.reason}` }
    }

    return { text: 'Ski theme on (this window draws it). Type /ski off to turn it off.' }
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }
    const { Svg } = $.ui.resolve(e)
    const source = String((e.props as { scene?: unknown }).scene) === 'ski-test' ? TEST_SCENE : SCENE

    return <Svg source={source} alt="A pencil-sketch ski mountain with chairlifts and falling snow" isInteractive />
  })
}
