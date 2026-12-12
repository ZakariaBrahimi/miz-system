import 'package:flutter/material.dart';
import 'package:iconsax_flutter/iconsax_flutter.dart';

import '../motion/miz_motion.dart';
import '../theme/miz_theme.dart';
import '../tokens/miz_tokens.g.dart';

/// Search field + "Filter" button (Activity, Marketplace). While searching (focused or has text)
/// the Filter button turns into a close button that clears and unfocuses, as in the Figma
/// "Activity / Transfers / Search" state.
class MizSearchBar extends StatefulWidget {
  const MizSearchBar({
    super.key,
    this.controller,
    this.hint = 'Search',
    this.onChanged,
    this.onSubmitted,
    this.onFilter,
    this.filterLabel = 'Filter',
    this.activeFilters = 0,
    this.autofocus = false,
  });
  final TextEditingController? controller;
  final String hint;
  final ValueChanged<String>? onChanged;
  final ValueChanged<String>? onSubmitted;

  /// Shows the Filter button when set.
  final VoidCallback? onFilter;
  final String filterLabel;

  /// Number of filters applied; shown as a dot on the Filter button.
  final int activeFilters;
  final bool autofocus;

  @override
  State<MizSearchBar> createState() => _MizSearchBarState();
}

class _MizSearchBarState extends State<MizSearchBar> {
  late final TextEditingController _c = widget.controller ?? TextEditingController();
  final _focus = FocusNode();

  bool get _searching => _focus.hasFocus || _c.text.isNotEmpty;

  @override
  void initState() {
    super.initState();
    _focus.addListener(_refresh);
    _c.addListener(_refresh);
  }

  void _refresh() => setState(() {});

  @override
  void dispose() {
    _focus.dispose();
    if (widget.controller == null) _c.dispose();
    super.dispose();
  }

  void _cancel() {
    _c.clear();
    widget.onChanged?.call('');
    _focus.unfocus();
  }

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    final motion = MizMotion.of(context);
    final border = OutlineInputBorder(
      borderRadius: BorderRadius.circular(MizRadius.md),
      borderSide: const BorderSide(color: MizColors.gray200),
    );
    return SizedBox(
      height: 40,
      child: Row(
        children: [
          Expanded(
            child: TextField(
              controller: _c,
              focusNode: _focus,
              autofocus: widget.autofocus,
              onChanged: widget.onChanged,
              onSubmitted: widget.onSubmitted,
              textInputAction: TextInputAction.search,
              style: miz.text.md,
              decoration: InputDecoration(
                hintText: widget.hint,
                filled: true,
                fillColor: MizColors.white,
                isDense: true,
                constraints: const BoxConstraints(minHeight: 40),
                contentPadding: const EdgeInsets.symmetric(horizontal: MizSpacing.s3, vertical: 10),
                prefixIcon: const Icon(Iconsax.search_normal_1_copy, size: 18, color: MizColors.gray500),
                prefixIconConstraints: const BoxConstraints(minWidth: 40),
                border: border,
                enabledBorder: border,
                focusedBorder: border.copyWith(borderSide: const BorderSide(color: MizColors.primary600, width: 1.5)),
              ),
            ),
          ),
          if (widget.onFilter != null || _searching) const SizedBox(width: MizSpacing.s2),
          AnimatedSwitcher(
            duration: motion.base,
            transitionBuilder: (c, a) => FadeTransition(
              opacity: a,
              child: ScaleTransition(scale: Tween(begin: 0.85, end: 1.0).animate(a), child: c),
            ),
            child: _searching
                ? IconButton(
                    key: const ValueKey('x'),
                    tooltip: 'Cancel search',
                    onPressed: _cancel,
                    icon: const Icon(Icons.close, color: MizColors.gray700),
                  )
                : widget.onFilter == null
                ? const SizedBox.shrink()
                : OutlinedButton.icon(
                    key: const ValueKey('f'),
                    onPressed: widget.onFilter,
                    style: OutlinedButton.styleFrom(
                      minimumSize: const Size(0, 40),
                      padding: const EdgeInsets.symmetric(horizontal: MizSpacing.s3),
                      foregroundColor: MizColors.gray900,
                      side: const BorderSide(color: MizColors.gray200),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(MizRadius.md)),
                    ),
                    icon: Badge(
                      isLabelVisible: widget.activeFilters > 0,
                      smallSize: 7,
                      backgroundColor: MizColors.primary500,
                      child: const Icon(Iconsax.setting_4_copy, size: 18),
                    ),
                    label: Text(widget.filterLabel, style: miz.text.md.copyWith(fontWeight: FontWeight.w500)),
                  ),
          ),
        ],
      ),
    );
  }
}
