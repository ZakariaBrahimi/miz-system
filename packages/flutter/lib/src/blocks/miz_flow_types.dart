import 'package:flutter/material.dart';
import 'package:iconsax_flutter/iconsax_flutter.dart';

import '../widgets/miz_card_row.dart';

/// A card the user saved. Holds only the last 4 digits.
@immutable
class MizSavedCard {
  const MizSavedCard({required this.id, required this.brand, required this.last4, this.bank, this.isDefault = false});
  final String id;
  final MizCardBrand brand;
  final String last4;
  final String? bank;
  final bool isDefault;
}

/// A bank in the add-card form's bank list.
@immutable
class MizBank {
  const MizBank(this.value, this.label);
  final String value;
  final String label;
}

/// Throw this from a block callback (onPay, onSend, onAddCard…) to show [message] to the user.
/// Any other error shows the block's generic message.
class MizFlowException implements Exception {
  const MizFlowException(this.message);
  final String message;

  @override
  String toString() => message;
}

/// The user-facing message for an error thrown by a block callback.
String mizErrorMessage(Object error, String fallback) => error is MizFlowException ? error.message : fallback;

/// App bar used by the blocks: title, and a back button when [onBack] is given.
PreferredSizeWidget mizBlockAppBar(String title, {VoidCallback? onBack}) => AppBar(
  automaticallyImplyLeading: false,
  centerTitle: false,
  titleSpacing: onBack == null ? 16 : 0,
  leading: onBack == null ? null : IconButton(tooltip: 'Back', icon: const _BackIcon(), onPressed: onBack),
  title: Text(title),
);

class _BackIcon extends StatelessWidget {
  const _BackIcon();

  @override
  Widget build(BuildContext context) {
    return Transform.flip(flipX: Directionality.of(context) == TextDirection.rtl, child: const Icon(Iconsax.arrow_left_copy));
  }
}
