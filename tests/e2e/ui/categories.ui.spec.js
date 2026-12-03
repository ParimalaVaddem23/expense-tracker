const { test, expect } = require('../fixtures');

test.describe('Category management UI', () => {
  test.beforeEach(async ({ expensePage }) => {
    await expensePage.goto();
  });

  test('TC-008: create a category and use it for an expense @smoke', async ({ expensePage }) => {
    await expensePage.createCategory('Pets');
    await expect(expensePage.category.locator('option', { hasText: 'Pets' })).toHaveCount(1);
    await expensePage.addExpense({ amount: 50, category: 'Pets', description: 'Dog food' });
    await expect(expensePage.rowFor('Dog food')).toHaveCount(1);
    await expect(expensePage.rowFor('Dog food')).toContainText('Pets');
  });

  test('TC-009: duplicate category name is rejected and shown', async ({ expensePage }) => {
    await expect(expensePage.category.locator('option', { hasText: 'Food' })).toHaveCount(1);
    await expensePage.createCategory('Food');
    await expect(expensePage.formError).toBeVisible();
    await expect(expensePage.formError).toContainText('Category already exists');
    await expect(expensePage.category.locator('option', { hasText: 'Food' })).toHaveCount(1);
  });
});
