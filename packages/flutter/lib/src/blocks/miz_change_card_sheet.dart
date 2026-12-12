import 'package:flutter/material.dart';
import 'package:iconsax_flutter/iconsax_flutter.dart';

import '../theme/miz_theme.dart';
import '../tokens/miz_tokens.g.dart';
import '../widgets/miz_button.dart';
import '../widgets/miz_card_row.dart';
import '../widgets/miz_feedback.dart';
import '../widgets/miz_status_badge.dart';
import 'miz_flow_types.dart';

/// What the user chose in the change-card sheet.
sealed class MizCardChoice {
  const MizCardChoice();
}

/// The user picked one of the saved cards.
final class MizCardPicked extends MizCardChoice {
  const MizCardPicked(this.cardId);
  final String cardId;
}

/// The user tapped "Add a new card".
final class MizAddNewCard extends MizCardChoice {
  const MizAddNewCard();
}

/// Bottom sheet listing saved cards. Tapping a card selects it and closes the sheet.
/// Returns null if the user closed the sheet.
Future<MizCardChoice?> showMizChangeCardSheet(BuildContext context, {required List<MizSavedCard> cards, String? selectedId}) {
  return showMizBottomSheet<MizCardChoice>(
    context,
    builder: (ctx) => MizChangeCardList(
      cards: cards,
      selectedId: selectedId,
      onPick: (id) => Navigator.of(ctx).pop(MizCardPicked(id)),
      onAddCard: () => Navigator.of(ctx).pop(const MizAddNewCard()),
    ),
  );
}

/// The body of the change-card sheet.
class MizChangeCardList extends StatelessWidget {
  const MizChangeCardList({super.key, required this.cards, this.selectedId, required this.onPick, required this.onAddCard});
  final List<MizSavedCard> cards;
  final String? selectedId;
  final ValueChanged<String> onPick;
  final VoidCallback onAddCard;

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    return Column(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Semantics(
          header: true,
          child: Text(
            'Choose a card',
            style: miz.text.h5.copyWith(fontWeight: miz.strongWeight, color: MizColors.gray900),
          ),
        ),
        const SizedBox(height: MizSpacing.s4),
        Flexible(
          child: SingleChildScrollView(
            child: Column(
              children: [
                for (final c in cards) ...[
                  MizCardRow(
                    brand: c.brand,
                    last4: c.last4,
                    bank: c.bank,
                    badge: c.isDefault ? const MizStatusBadge(label: 'Default', tone: MizBadgeTone.brand, dot: false) : null,
                    selected: c.id == selectedId,
                    onTap: () => onPick(c.id),
                  ),
                  const SizedBox(height: MizSpacing.s2),
                ],
              ],
            ),
          ),
        ),
        const SizedBox(height: MizSpacing.s2),
        MizButton(
          label: 'Add a new card',
          leadingIcon: Iconsax.add_copy,
          variant: MizButtonVariant.secondary,
          size: MizButtonSize.lg,
          expand: true,
          onPressed: onAddCard,
        ),
      ],
    );
  }
}
