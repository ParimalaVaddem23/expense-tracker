Feature: Manage categories from the UI
  As a user I want to create my own expense categories
  so that I can group spending the way I think about it.

  Background:
    Given the Expense Tracker is open in the browser

  @TC-008 @smoke @EX-61
  Scenario: Create a new category and use it for an expense
    When I create a category named "Pets"
    Then "Pets" appears in the category dropdown
    # derived from AC scenario 1: an expense needs an amount and a description to be saved
    When I enter amount "50", choose category "Pets" and description "Dog food"
    And I click "Add expense"
    Then the expense "Dog food" is saved and listed with category "Pets"

  @TC-009 @EX-61
  Scenario: Duplicate category name is rejected and shown to the user
    Given a category named "Food" already exists
    When I create a category named "Food"
    Then I see an error message "Category already exists"
    # derived from AC scenario 2: "no duplicate" is checked by counting dropdown options
    And the category dropdown lists "Food" only once
