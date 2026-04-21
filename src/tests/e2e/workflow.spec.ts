import { test, expect } from '@playwright/test'

test.describe('HR Workflow Designer', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    // Clear localStorage before each test for a clean slate
    await page.evaluate(() => localStorage.clear())
    await page.reload()
    await page.waitForLoadState('networkidle')
  })

  // ─── Layout ────────────────────────────────────────────────────────────────

  test('renders the topbar, sidebar and canvas', async ({ page }) => {
    await expect(page.getByText('HR Workflow')).toBeVisible()
    await expect(page.getByText('Node Palette')).toBeVisible()
    await expect(page.locator('.react-flow')).toBeVisible()
  })

  test('shows all 5 node types in the palette', async ({ page }) => {
    const labels = ['Start', 'Task', 'Approval', 'Automated Step', 'End']
    for (const label of labels) {
      await expect(page.getByText(label).first()).toBeVisible()
    }
  })

  // ─── Drag & Drop ──────────────────────────────────────────────────────────

  test('can drag a Start node onto the canvas', async ({ page }) => {
    const canvas = page.locator('.react-flow__pane')
    const startTile = page.locator('[draggable="true"]').filter({ hasText: 'Start' })
    const canvasBounds = await canvas.boundingBox()!

    await startTile.dragTo(canvas, {
      targetPosition: {
        x: (canvasBounds!.width ?? 400) / 2,
        y: (canvasBounds!.height ?? 400) / 2,
      },
    })

    // A Start node should now appear on the canvas
    await expect(page.locator('.react-flow__node').first()).toBeVisible()
  })

  // ─── Node Config Panel ────────────────────────────────────────────────────

  test('clicking a node opens the config panel', async ({ page }) => {
    const canvas = page.locator('.react-flow__pane')
    const taskTile = page.locator('[draggable="true"]').filter({ hasText: 'Task' })

    await taskTile.dragTo(canvas, { targetPosition: { x: 300, y: 200 } })

    const node = page.locator('.react-flow__node').first()
    await node.click()

    // Config panel should appear on the right
    await expect(page.getByText('Title').first()).toBeVisible()
  })

  test('updating node title reflects on the canvas', async ({ page }) => {
    const canvas = page.locator('.react-flow__pane')
    const taskTile = page.locator('[draggable="true"]').filter({ hasText: 'Task' })

    await taskTile.dragTo(canvas, { targetPosition: { x: 300, y: 200 } })
    await page.locator('.react-flow__node').first().click()

    // Find the title input in the config panel and update it
    const titleInput = page.locator('input[placeholder*="Collect"]').first()
    await titleInput.fill('My Custom Task')

    // The node on the canvas should update
    await expect(page.locator('.react-flow__node').getByText('My Custom Task')).toBeVisible()
  })

  // ─── Delete ───────────────────────────────────────────────────────────────

  test('delete button in config panel removes the node', async ({ page }) => {
    const canvas = page.locator('.react-flow__pane')
    const taskTile = page.locator('[draggable="true"]').filter({ hasText: 'Task' })

    await taskTile.dragTo(canvas, { targetPosition: { x: 300, y: 200 } })
    await page.locator('.react-flow__node').first().click()

    const deleteButtons = page.getByRole('button', { name: /delete node/i })
    await deleteButtons.last().click()

    await expect(page.locator('.react-flow__node')).toHaveCount(0)
  })

  // ─── Sandbox ──────────────────────────────────────────────────────────────

  test('Test Workflow button opens the sandbox panel', async ({ page }) => {
    await page.getByRole('button', { name: /test workflow/i }).click()
    await expect(page.getByText('Workflow Sandbox')).toBeVisible()
    await expect(page.getByRole('button', { name: /run simulation/i })).toBeVisible()
  })

  test('running simulation on empty canvas shows validation errors', async ({ page }) => {
    await page.getByRole('button', { name: /test workflow/i }).click()
    await page.getByRole('button', { name: /run simulation/i }).click()
    await expect(page.getByText(/empty|start node|End node/i).first()).toBeVisible()
  })

  // ─── Export / Import ──────────────────────────────────────────────────────

  test('Export button triggers a file download', async ({ page }) => {
    const downloadPromise = page.waitForEvent('download')
    await page.getByRole('button', { name: /export/i }).click()
    const download = await downloadPromise
    expect(download.suggestedFilename()).toMatch(/workflow-\d+\.json/)
  })

  // ─── Undo / Redo ──────────────────────────────────────────────────────────

  test('undo button is disabled on fresh canvas', async ({ page }) => {
    const undoBtn = page.locator('button[title*="Undo"]')
    await expect(undoBtn).toBeDisabled()
  })

  test('undo removes a dropped node', async ({ page }) => {
    const canvas = page.locator('.react-flow__pane')
    const taskTile = page.locator('[draggable="true"]').filter({ hasText: 'Task' })

    await taskTile.dragTo(canvas, { targetPosition: { x: 300, y: 200 } })
    await expect(page.locator('.react-flow__node')).toHaveCount(1)

    await page.locator('button[title*="Undo"]').click()
    await expect(page.locator('.react-flow__node')).toHaveCount(0)
  })

  // ─── Keyboard shortcuts ───────────────────────────────────────────────────

  test('Cmd+Z triggers undo', async ({ page }) => {
    const canvas = page.locator('.react-flow__pane')
    const taskTile = page.locator('[draggable="true"]').filter({ hasText: 'Task' })

    await taskTile.dragTo(canvas, { targetPosition: { x: 300, y: 200 } })
    await expect(page.locator('.react-flow__node')).toHaveCount(1)

    await page.keyboard.press('Meta+z')
    await expect(page.locator('.react-flow__node')).toHaveCount(0)
  })
})
