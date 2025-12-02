declare const Components: any
declare const dump: (message: string) => void

var Zotero: any // eslint-disable-line no-var
var Services: any // eslint-disable-line no-var

Components.utils.import('resource://gre/modules/Services.jsm')

const ADDON_PREFIX = 'CONVERT-TO-PREPRINT'
const TARGET_KEY = 'p'

let keyListener: (event: KeyboardEvent) => void

function debug(message: string): void {
  const prefixed = `${ADDON_PREFIX}: ${message}`
  if (typeof Zotero !== 'undefined' && Zotero?.debug) {
    Zotero.debug(prefixed)
    return
  }
  dump(`${prefixed}\n`)
}

async function waitForZotero(): Promise<void> {
  if (typeof Zotero !== 'undefined') {
    await Zotero.initializationPromise
    return
  }

  const windows = Services.wm.getEnumerator('navigator:browser')
  while (windows.hasMoreElements()) {
    const win = windows.getNext()
    if (win.Zotero) {
      Zotero = win.Zotero
      break
    }
  }

  if (typeof Zotero === 'undefined') {
    await new Promise<void>(resolve => {
      const listener = {
        onOpenWindow(aWindow) {
          const domWindow = aWindow.QueryInterface(Components.interfaces.nsIInterfaceRequestor)
            .getInterface(Components.interfaces.nsIDOMWindow)
          const onLoad = () => {
            domWindow.removeEventListener('load', onLoad, false)
            if (domWindow.Zotero) {
              Services.wm.removeListener(listener)
              Zotero = domWindow.Zotero
              resolve()
            }
          }
          domWindow.addEventListener('load', onLoad, false)
        },
      }
      Services.wm.addListener(listener)
    })
  }

  await Zotero.initializationPromise
}

function getItemsTree(): HTMLElement {
  const pane = Zotero.getActiveZoteroPane()
  const tree = pane.document.getElementById('zotero-items-tree')
  if (!tree) throw new Error('Unable to find zotero-items-tree; Zotero UI not ready')
  return tree as HTMLElement
}

function ensurePreprintType(): number {
  const typeID = Zotero.ItemTypes.getID('preprint')
  if (!Number.isInteger(typeID) || typeID < 0) throw new Error('Zotero does not expose a preprint item type')
  return typeID
}

function assertSelection(items: any[]): void {
  if (!items || !items.length) throw new Error('Select at least one Zotero item before pressing "p"')
}

async function convertSelectionToPreprint(): Promise<void> {
  const pane = Zotero.getActiveZoteroPane()
  const selected = pane.getSelectedItems()
  assertSelection(selected)
  const regularItems = selected.filter(item => item.isRegularItem())
  if (!regularItems.length) throw new Error('Selected entries are not regular Zotero items')

  const preprintType = ensurePreprintType()
  for (const item of regularItems) {
    await item.loadAllData()
    item.setType(preprintType)
    await item.saveTx()
  }

  debug(`Converted ${regularItems.length} item(s) to preprint`)
}

function ensureListener(): void {
  cleanup()
  const tree = getItemsTree()
  keyListener = (event: KeyboardEvent) => {
    if (event.key !== TARGET_KEY) return
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    event.stopPropagation()
    event.preventDefault()
    convertSelectionToPreprint()
  }
  tree.addEventListener('keydown', keyListener, false)
  debug('Key listener installed')
}

function cleanup(): void {
  const tree = Zotero?.getActiveZoteroPane?.()?.document?.getElementById?.('zotero-items-tree')
  if (tree && keyListener) {
    tree.removeEventListener('keydown', keyListener, false)
  }
  keyListener = undefined
}

function install(): void { }

async function startup(): Promise<void> {
  await waitForZotero()
  ensureListener()
}

function shutdown(): void {
  cleanup()
}

function uninstall(): void { }

export { install, startup, shutdown, uninstall }

