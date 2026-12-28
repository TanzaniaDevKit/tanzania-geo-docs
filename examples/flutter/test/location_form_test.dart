import 'package:material_ui/material_ui.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:tanzania_geo/tanzania_geo.dart';
import 'package:tanzania_geo_docs_example/location_form.dart';

Future<void> choose(WidgetTester tester, String label, String name) async {
  await tester.tap(find.widgetWithText(DropdownButtonFormField<String>, label));
  await tester.pumpAndSettle();
  await tester.tap(find.text(name).last);
  await tester.pumpAndSettle();
}

Widget host(Widget child) => MaterialApp(
      home: Scaffold(body: SingleChildScrollView(child: child)),
    );

void main() {
  testWidgets('the form reports the chosen ward identifier', (tester) async {
    final reported = <String?>[];
    await tester.pumpWidget(host(LocationForm(onChanged: reported.add)));

    await choose(tester, 'Region', 'Arusha');
    await choose(tester, 'District', 'Arumeru');
    expect(reported, [null, null]);
    await choose(tester, 'Ward', 'Akheri');
    expect(reported.last, 'TZ-WRD-ARUSHA-ARUMERU-AKHERI');

    // Choosing another region clears the ward.
    await choose(tester, 'Region', 'Dodoma');
    expect(reported.last, isNull);
  });

  testWidgets('district and ward are disabled until their parent is chosen', (tester) async {
    await tester.pumpWidget(host(LocationForm(onChanged: (_) {})));

    DropdownButtonFormField<String> field(String label) =>
        tester.widget(find.widgetWithText(DropdownButtonFormField<String>, label));

    expect(field('Region').onChanged, isNotNull);
    expect(field('District').onChanged, isNull);
    expect(field('Ward').onChanged, isNull);

    await choose(tester, 'Region', 'Arusha');
    expect(field('District').onChanged, isNotNull);
    expect(field('Ward').onChanged, isNull);
  });

  testWidgets('a stored identifier is shown as names', (tester) async {
    await tester.pumpWidget(host(const LocationLabel(wardId: 'TZ-WRD-ARUSHA-ARUMERU-AKHERI')));
    expect(find.text('Akheri, Arumeru, Arusha'), findsOneWidget);

    await tester.pumpWidget(host(const LocationLabel(wardId: 'not-in-the-dataset')));
    expect(find.text('Unknown location'), findsOneWidget);
  });

  testWidgets('search lists matches and reports the one tapped', (tester) async {
    Location? selected;
    await tester.pumpWidget(host(LocationSearch(onSelected: (l) => selected = l)));

    await tester.enterText(find.byType(TextField), 'kariako');
    await tester.pump();
    expect(find.text('Kariakoo'), findsOneWidget);

    await tester.tap(find.text('Kariakoo'));
    expect(selected?.id, 'TZ-WRD-DAR-ES-SALAAM-ILALA-KARIAKOO');

    await tester.enterText(find.byType(TextField), 'ma');
    await tester.pump();
    expect(find.byType(ListTile), findsNWidgets(8));
  });
}
