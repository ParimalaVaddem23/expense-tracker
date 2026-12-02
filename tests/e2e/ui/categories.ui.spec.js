const { test, expect } = require('../fixtures');

test.describe('Expense Tracker UI - categories', () => {
  test.beforeEach(async ({ expensePage }) => {
    await expensePage.goto();
  });

  test('TC-008: create a new category and use it for an expense @smoke @EX-61', async ({ expensePage }) => {
    await expensePage.createCategory('Pets');
    await expect(expensePage.categoryOption('Pets')).toHaveCount(1);
    await expect(expensePage.category.locator('option:checked')).toHaveText('Pets');

    await expensePage.addExpense({ amount: 45, category: 'Pets', description: 'Dog food' });
    await expect(expensePage.rowFor('Dog food')).toHaveCount(1);
    await expect(expensePage.rowFor('Dog food')).toContainText('Pets');
    await expect(expensePage.rowFor('Dog food')).toContainText('45.00');
  });

  test('TC-009: duplicate category name is rejected and shown to the user @EX-61', async ({ expensePage }) => {
    await expect(expensePage.categoryOption('Food')).toHaveCount(1);

    await expensePage.newCategoryInput.fill('Food');
    await expensePage.addCategoryBtn.click();

    await expect(expensePage.formError).toBeVisible();
    await expect(expensePage.formError).toContainText('Category already exists');
    await expect(expensePage.categoryOption('Food')).toHaveCount(1);
  });
});
