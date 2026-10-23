// main.dart
// Personal Expense Tracker (Quiz - Question 2, Alpha)
//
// Two screens, both kept in this single file as the quiz requires:
//   1. HomeScreen    -> welcome message + monthly income + "Add Expenses" button
//   2. ExpenseScreen -> category-wise expenses + "Submit" to see saved/overspent

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

// ---------------------------------------------------------------------------
// Hardcoded user details - change them here and the whole app updates.
// ---------------------------------------------------------------------------
const String kUserName = 'Mahyudeen Shahid';
const String kRegNo = '23-SE-21';
const String kSession = 'Fall 2026';
const String kDefaultIncome = '50000'; // pre-filled in the income TextField

// ---------------------------------------------------------------------------
// Color palette: "Deep forest on bone". ONE brand color (forest green) on a
// warm bone background. The lighter green and the red are reserved for the
// result, so they always mean "saved" / "overspent".
// ---------------------------------------------------------------------------
const Color kBrand = Color(0xFF1E4636); // brand: header, buttons, icons
const Color kPaper = Color(0xFFF3EFE6); // screen background (bone)
const Color kPaperDark = Color(0xFFE5DFD1); // backdrop behind the phone column
const Color kSurface = Color(0xFFFBF9F4); // cards and text fields
const Color kBorder = Color(0xFFDCD6C8); // hairline borders
const Color kText = Color(0xFF1D2420); // main text
const Color kMuted = Color(0xFF69706A); // secondary text
const Color kSaved = Color(0xFF2F7A4D); // result: saved
const Color kSavedTint = Color(0xFFE3F0E5);
const Color kOver = Color(0xFFB23A2E); // result: overspent
const Color kOverTint = Color(0xFFF6E4E1);

// Expense categories required by the quiz, each with an icon for the row.
const List<({String name, IconData icon})> kCategories = [
  (name: 'Grocery', icon: Icons.shopping_cart),
  (name: 'Electricity & Gas Bill', icon: Icons.bolt),
  (name: 'Internet', icon: Icons.wifi),
  (name: 'Education', icon: Icons.school),
  (name: 'Entertainment', icon: Icons.movie),
  (name: 'Savings', icon: Icons.savings),
  (name: 'Travel', icon: Icons.flight),
];

// Only digits and one decimal point (max 2 decimals) are allowed in amounts.
final TextInputFormatter kAmountFormatter =
    FilteringTextInputFormatter.allow(RegExp(r'^\d*\.?\d{0,2}'));

/// Formats an amount like "PKR 5,000" (or "PKR 5,000.50" if it has cents).
String formatPkr(double amount) {
  final bool isWhole = amount == amount.roundToDouble();
  final String text = amount.toStringAsFixed(isWhole ? 0 : 2);
  final List<String> parts = text.split('.');
  // Insert a comma between every group of three digits.
  final String whole = parts[0].replaceAllMapped(
    RegExp(r'\B(?=(\d{3})+(?!\d))'),
    (match) => ',',
  );
  return 'PKR ${parts.length > 1 ? '$whole.${parts[1]}' : whole}';
}

/// Rounded outline used by every TextField (only the color/width change).
OutlineInputBorder _fieldBorder(Color color, {double width = 1}) {
  return OutlineInputBorder(
    borderRadius: BorderRadius.circular(12),
    borderSide: BorderSide(color: color, width: width),
  );
}

void main() => runApp(const ExpenseTrackerApp());

// ---------------------------------------------------------------------------
// App root: theme + a builder that keeps the UI phone-width on wide windows.
// ---------------------------------------------------------------------------
class ExpenseTrackerApp extends StatelessWidget {
  const ExpenseTrackerApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Expense Tracker',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        useMaterial3: true,
        // Explicit scheme (no seed): every color in the app is one of the
        // constants above, so nothing gets an automatic tint.
        colorScheme: const ColorScheme.light(
          primary: kBrand,
          onPrimary: Colors.white,
          surface: kPaper,
          onSurface: kText,
          outline: kBorder,
        ),
        scaffoldBackgroundColor: kPaper,
        appBarTheme: const AppBarTheme(
          backgroundColor: kPaper,
          surfaceTintColor: Colors.transparent, // no color shift when scrolling
          foregroundColor: kText,
          elevation: 0,
          scrolledUnderElevation: 0,
          centerTitle: false,
          titleTextStyle: TextStyle(
            fontSize: 18,
            fontWeight: FontWeight.w600,
            color: kText,
          ),
        ),
        inputDecorationTheme: InputDecorationTheme(
          filled: true,
          fillColor: kSurface,
          hintStyle: const TextStyle(color: kMuted),
          border: _fieldBorder(kBorder),
          enabledBorder: _fieldBorder(kBorder),
          focusedBorder: _fieldBorder(kBrand, width: 1.8),
          errorBorder: _fieldBorder(kOver),
          focusedErrorBorder: _fieldBorder(kOver, width: 1.8),
        ),
        elevatedButtonTheme: ElevatedButtonThemeData(
          style: ElevatedButton.styleFrom(
            backgroundColor: kBrand, // solid brand button
            foregroundColor: Colors.white,
            elevation: 0,
            minimumSize: const Size.fromHeight(52),
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(12),
            ),
            textStyle: const TextStyle(fontSize: 16, fontWeight: FontWeight.w600),
          ),
        ),
      ),
      // Wrap every screen: centered column, max 430px wide (a phone width).
      // In Chrome DevTools mobile mode it simply fills the screen.
      builder: (context, child) => ColoredBox(
        color: kPaperDark,
        child: Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 430),
            child: child,
          ),
        ),
      ),
      home: const HomeScreen(),
    );
  }
}

// ===========================================================================
// SCREEN 1 - Home
// ===========================================================================
class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  // Holds whatever the user types in the income field.
  final TextEditingController _incomeController =
      TextEditingController(text: kDefaultIncome);
  String? _incomeError; // shown under the field when the income is invalid

  @override
  void dispose() {
    _incomeController.dispose();
    super.dispose();
  }

  /// Validates the income, then opens the Expense screen and passes
  /// the user's name and the monthly income to it.
  void _openExpenses() {
    final double? income = double.tryParse(_incomeController.text);
    if (income == null || income <= 0) {
      setState(() => _incomeError = 'Enter a valid monthly income');
      return;
    }
    setState(() => _incomeError = null);
    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (_) => ExpenseScreen(userName: kUserName, income: income),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: SingleChildScrollView(
          child: Column(
            children: [
              // ---- Header: avatar + welcome message + reg no / session ----
              Container(
                width: double.infinity,
                padding: const EdgeInsets.fromLTRB(24, 40, 24, 32),
                decoration: const BoxDecoration(
                  color: kBrand, // flat brand color, no gradient
                  borderRadius: BorderRadius.vertical(
                    bottom: Radius.circular(32),
                  ),
                ),
                child: Column(
                  children: [
                    const CircleAvatar(
                      radius: 44,
                      backgroundColor: Colors.white,
                      child: Icon(Icons.person, size: 52, color: kBrand),
                    ),
                    const SizedBox(height: 16),
                    // Welcome message built from the user's name.
                    const Text(
                      'Welcome, $kUserName!',
                      textAlign: TextAlign.center,
                      style: TextStyle(
                        color: Colors.white,
                        fontSize: 24,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    const SizedBox(height: 8),
                    Text(
                      'Reg: $kRegNo  ·  $kSession',
                      style: TextStyle(
                        color: Colors.white.withValues(alpha: 0.75),
                        fontSize: 14,
                      ),
                    ),
                  ],
                ),
              ),

              // ---- Income card + button ----
              Padding(
                padding: const EdgeInsets.all(24),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    const Text(
                      'Total Monthly Income',
                      style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600),
                    ),
                    const SizedBox(height: 8),
                    TextField(
                      controller: _incomeController,
                      keyboardType:
                          const TextInputType.numberWithOptions(decimal: true),
                      inputFormatters: [kAmountFormatter],
                      // Typing again clears the error message.
                      onChanged: (_) {
                        if (_incomeError != null) {
                          setState(() => _incomeError = null);
                        }
                      },
                      decoration: InputDecoration(
                        prefixIcon: const Icon(Icons.account_balance_wallet),
                        prefixText: 'PKR ',
                        hintText: 'e.g. 50000',
                        errorText: _incomeError,
                      ),
                    ),
                    const SizedBox(height: 24),
                    ElevatedButton(
                      onPressed: _openExpenses,
                      child: const Text('Add Expenses'),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

// ===========================================================================
// SCREEN 2 - Add Expense
// ===========================================================================
class ExpenseScreen extends StatefulWidget {
  const ExpenseScreen({super.key, required this.userName, required this.income});

  // Both values are received from the Home screen.
  final String userName;
  final double income;

  @override
  State<ExpenseScreen> createState() => _ExpenseScreenState();
}

class _ExpenseScreenState extends State<ExpenseScreen> {
  late final TextEditingController _incomeController; // read-only display
  late final List<TextEditingController> _amountControllers; // one per category
  final ScrollController _scrollController = ScrollController();

  // Result of the last Submit. _total == null means "nothing submitted yet".
  double? _total;
  double _remaining = 0;

  @override
  void initState() {
    super.initState();
    _incomeController = TextEditingController(text: formatPkr(widget.income));
    _amountControllers = List.generate(
      kCategories.length,
      (_) => TextEditingController(),
    );
  }

  @override
  void dispose() {
    _incomeController.dispose();
    for (final controller in _amountControllers) {
      controller.dispose();
    }
    _scrollController.dispose();
    super.dispose();
  }

  /// Sums every entered amount, works out income - expenses and rebuilds
  /// the screen (setState) so the result card appears.
  void _submit() {
    FocusScope.of(context).unfocus(); // close the keyboard

    double total = 0;
    for (final controller in _amountControllers) {
      total += double.tryParse(controller.text) ?? 0; // empty box counts as 0
    }
    // Round to cents so values like 0.1 + 0.2 don't show odd remainders.
    final double remaining = ((widget.income - total) * 100).round() / 100;

    setState(() {
      _total = total;
      _remaining = remaining;
    });

    // After the rebuild, scroll down so the result is visible.
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (_scrollController.hasClients) {
        _scrollController.animateTo(
          _scrollController.position.maxScrollExtent,
          duration: const Duration(milliseconds: 400),
          curve: Curves.easeOut,
        );
      }
    });
  }

  /// Result card: message + total expenses + remaining amount.
  Widget _buildResult() {
    final bool saved = _remaining > 0;
    final bool overspent = _remaining < 0;

    final String message = saved
        ? 'You saved ${formatPkr(_remaining)} this month!'
        : overspent
            ? 'You overspent by ${formatPkr(-_remaining)} this month.'
            : 'You spent exactly your income this month.';
    final Color color = saved
        ? kSaved
        : overspent
            ? kOver
            : kMuted;
    final Color tint = saved
        ? kSavedTint
        : overspent
            ? kOverTint
            : kSurface;
    final IconData icon = saved
        ? Icons.check_circle
        : overspent
            ? Icons.warning_amber_rounded
            : Icons.info;

    return Container(
      margin: const EdgeInsets.only(top: 20),
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: tint,
        border: Border.all(color: color),
        borderRadius: BorderRadius.circular(16),
      ),
      child: Column(
        children: [
          Row(
            children: [
              Icon(icon, color: color, size: 32),
              const SizedBox(width: 12),
              Expanded(
                child: Text(
                  message,
                  style: TextStyle(
                    color: color,
                    fontSize: 17,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ),
            ],
          ),
          Divider(height: 24, color: color.withValues(alpha: 0.35)),
          _summaryRow('Total expenses', formatPkr(_total!)),
          const SizedBox(height: 6),
          _summaryRow(
            'Remaining',
            _remaining < 0 ? '-${formatPkr(-_remaining)}' : formatPkr(_remaining),
          ),
        ],
      ),
    );
  }

  Widget _summaryRow(String label, String value) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.spaceBetween,
      children: [
        Text(label),
        Text(value, style: const TextStyle(fontWeight: FontWeight.w600)),
      ],
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      // AppBar title uses the name received from the Home screen.
      appBar: AppBar(
        title: Text(
          'Expenses for ${widget.userName}',
          overflow: TextOverflow.ellipsis,
        ),
      ),
      body: ListView(
        controller: _scrollController,
        padding: const EdgeInsets.all(16),
        children: [
          // Income received from Home - read-only, so it cannot be edited.
          TextField(
            controller: _incomeController,
            readOnly: true,
            decoration: const InputDecoration(
              labelText: 'Monthly income',
              prefixIcon: Icon(Icons.account_balance_wallet),
            ),
          ),
          const SizedBox(height: 20),
          const Text(
            'Enter this month\'s expenses',
            style: TextStyle(fontSize: 16, fontWeight: FontWeight.w600),
          ),
          const SizedBox(height: 8),

          // One row per category: icon + name (Text) + amount (TextField).
          for (int i = 0; i < kCategories.length; i++)
            Container(
              margin: const EdgeInsets.only(top: 8),
              padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
              decoration: BoxDecoration(
                color: kSurface,
                border: Border.all(color: kBorder),
                borderRadius: BorderRadius.circular(12),
              ),
              child: Row(
                children: [
                  Icon(kCategories[i].icon, color: kBrand),
                  const SizedBox(width: 12),
                  Expanded(flex: 5, child: Text(kCategories[i].name)),
                  const SizedBox(width: 8),
                  Expanded(
                    flex: 4,
                    child: TextField(
                      controller: _amountControllers[i],
                      keyboardType:
                          const TextInputType.numberWithOptions(decimal: true),
                      inputFormatters: [kAmountFormatter],
                      textAlign: TextAlign.right,
                      // Editing an amount makes the old result stale -> hide it.
                      onChanged: (_) {
                        if (_total != null) setState(() => _total = null);
                      },
                      decoration: const InputDecoration(
                        isDense: true,
                        hintText: '0',
                        prefixText: 'PKR ',
                      ),
                    ),
                  ),
                ],
              ),
            ),

          const SizedBox(height: 24),
          ElevatedButton(onPressed: _submit, child: const Text('Submit')),

          // The result only exists after Submit has been pressed.
          if (_total != null) _buildResult(),
        ],
      ),
    );
  }
}
