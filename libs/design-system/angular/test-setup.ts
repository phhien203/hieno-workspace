import { getTestBed } from '@angular/core/testing'
import {
  BrowserTestingModule,
  platformBrowserTesting,
} from '@angular/platform-browser/testing'
import { afterEach } from 'vitest'

// This file runs before every test file, and a worker can run several of them. CI has
// fewer workers than most computers.
getTestBed().resetTestEnvironment()
getTestBed().initTestEnvironment(BrowserTestingModule, platformBrowserTesting())

// jsdom has no layout, so nothing changes size.
globalThis.ResizeObserver ??= class {
  observe = () => undefined
  unobserve = () => undefined
  disconnect = () => undefined
}

// Angular does this itself only when the test functions are globals.
afterEach(() => {
  getTestBed().resetTestingModule()
})
