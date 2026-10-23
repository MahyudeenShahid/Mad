// Widget test: walks through both screens and checks the saved / overspent text.
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'package:expense_tracker/main.dart';

void main() {
  testWidgets('Home -> Expenses -> Submit shows saved then overspent',
      (WidgetTester tester) async {
    // Tall phone-like surface so every row of the ListView is built.
    tester.view.physicalSize = const Size(800, 1800);
    tester.view.devicePixelRatio = 1.0;
    addTearDown(tester.view.reset);

    await tester.pumpWidget(const ExpenseTrackerApp());

    // Home screen shows the welcome message.
    expect(find.text('Welcome, $kUserName!'), findsOneWidget);

    // Open the Expense screen (default income is PKR 50,000).
    await tester.tap(find.text('Add Expenses'));
    await tester.pumpAndSettle();
    expect(find.text('Expenses for $kUserName'), findsOneWidget);
    expect(find.text('PKR 50,000'), findsOneWidget);

    // TextField 0 is the read-only income; 1..7 are the categories.
    final Finder fields = find.byType(TextField);
    expect(fields, findsNWidgets(1 + kCategories.length));

    await tester.enterText(fields.at(1), '20000'); // Grocery
    await tester.enterText(fields.at(7), '5000'); // Travel
    await tester.tap(find.text('Submit'));
    await tester.pumpAndSettle();
    expect(find.text('You saved PKR 25,000 this month!'), findsOneWidget);

    // Editing a value hides the stale result; submitting again recalculates.
    await tester.enterText(fields.at(1), '60000');
    await tester.pump();
    expect(find.textContaining('You saved'), findsNothing);
    await tester.tap(find.text('Submit'));
    await tester.pumpAndSettle();
    expect(find.text('You overspent by PKR 15,000 this month.'), findsOneWidget);
  });

  test('formatPkr adds thousands separators', () {
    expect(formatPkr(5000), 'PKR 5,000');
    expect(formatPkr(1234567), 'PKR 1,234,567');
    expect(formatPkr(3200.5), 'PKR 3,200.50');
    expect(formatPkr(0), 'PKR 0');
  });
}
