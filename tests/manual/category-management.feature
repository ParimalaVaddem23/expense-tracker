Feature: Manage categories
  As a user I want to create my own expense categories
  so that I can classify spending that the default categories do not cover.

  Background:
    Given the Expense Tracker is open in the browser

  @TC-008 @EX-61 @smoke
  Scenario: Create a new category from the UI and use it for an expense
    When I create a category named "Pets"
    Then "Pets" appears in the category dropdown
    When I add an expense with category "Pets"
    Then the expense is saved and listed with category "Pets"

  @TC-009 @EX-61
  Scenario: Duplicate category name is rejected and shown to the user
    Given a category named "Food" already exists
    When I create a category named "Food"
    Then I see an error message "Category already exists"
    And no duplicate "Food" category is added
