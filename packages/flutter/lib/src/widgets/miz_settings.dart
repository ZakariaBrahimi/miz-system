import 'package:flutter/material.dart';
import 'package:iconsax_flutter/iconsax_flutter.dart';

import '../theme/miz_theme.dart';
import '../tokens/miz_tokens.g.dart';
import 'miz_avatar.dart';
import 'miz_form_fields.dart';
import 'miz_section_card.dart';

enum MizKycStatus { approved, pending, rejected, none }

/// KYC status pill (Profile: Approved / Pending / Rejected).
class MizKycBadge extends StatelessWidget {
  const MizKycBadge({super.key, required this.status, this.label});
  final MizKycStatus status;
  final String? label;

  @override
  Widget build(BuildContext context) {
    final (fg, bg, text) = switch (status) {
      MizKycStatus.approved => (MizColors.success700, MizColors.success50, 'Approved'),
      MizKycStatus.pending => (MizColors.warning700, MizColors.warning50, 'Pending'),
      MizKycStatus.rejected => (MizColors.error500, MizColors.error50, 'Rejected'),
      MizKycStatus.none => (MizColors.gray600, MizColors.gray100, 'Not verified'),
    };
    return Semantics(
      label: 'Verification ${label ?? text}',
      excludeSemantics: true,
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
        decoration: BoxDecoration(color: bg, borderRadius: BorderRadius.circular(MizRadius.full)),
        child: Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Container(
              width: 6,
              height: 6,
              decoration: BoxDecoration(color: fg, shape: BoxShape.circle),
            ),
            const SizedBox(width: 4),
            Text(
              label ?? text,
              style: context.miz.text.xs.copyWith(color: fg, fontWeight: FontWeight.w600),
            ),
          ],
        ),
      ),
    );
  }
}

/// Profile card at the top of "More": avatar, username, copyable ID, KYC badge and a
/// "Profile Details" button.
class MizProfileHeader extends StatelessWidget {
  const MizProfileHeader({
    super.key,
    required this.name,
    required this.userId,
    this.image,
    this.kyc = MizKycStatus.none,
    this.onDetails,
    this.detailsLabel = 'Profile Details',
  });
  final String name;
  final String userId;
  final ImageProvider? image;
  final MizKycStatus kyc;
  final VoidCallback? onDetails;
  final String detailsLabel;

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    return Container(
      padding: const EdgeInsets.all(MizSpacing.s3),
      decoration: BoxDecoration(
        color: MizColors.white,
        borderRadius: BorderRadius.circular(MizRadius.lg),
        border: Border.all(color: MizColors.gray100),
      ),
      child: Stack(
        children: [
          PositionedDirectional(top: 0, end: 0, child: MizKycBadge(status: kyc)),
          Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              const SizedBox(height: MizSpacing.s2),
              Center(
                child: MizAvatar(name: name, image: image, size: 64),
              ),
              const SizedBox(height: MizSpacing.s2),
              Text(
                name,
                textAlign: TextAlign.center,
                style: miz.text.lg.copyWith(fontWeight: FontWeight.w600, color: MizColors.gray900),
              ),
              Center(
                child: MizCopyField(value: userId, label: 'ID', compact: true),
              ),
              const SizedBox(height: MizSpacing.s3),
              Material(
                color: MizColors.gray50,
                borderRadius: BorderRadius.circular(MizRadius.md),
                child: InkWell(
                  onTap: onDetails,
                  borderRadius: BorderRadius.circular(MizRadius.md),
                  child: Padding(
                    padding: const EdgeInsets.symmetric(vertical: MizSpacing.s2 + 2),
                    child: Row(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        const Icon(Iconsax.eye_copy, size: 16, color: MizColors.gray800),
                        const SizedBox(width: 6),
                        Text(
                          detailsLabel,
                          style: miz.text.sm.copyWith(fontWeight: FontWeight.w500, color: MizColors.gray900),
                        ),
                      ],
                    ),
                  ),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

/// Settings row: icon, title, optional value ("English") and chevron. [destructive] makes the row
/// red with no chevron (Logout). Use a [trailing] Switch for toggles.
class MizSettingsTile extends StatelessWidget {
  const MizSettingsTile({super.key, required this.icon, required this.title, this.value, this.onTap, this.destructive = false, this.trailing, this.subtitle});
  final IconData icon;
  final String title;
  final String? value;
  final String? subtitle;
  final VoidCallback? onTap;
  final bool destructive;
  final Widget? trailing;

  @override
  Widget build(BuildContext context) {
    final miz = context.miz;
    final fg = destructive ? MizColors.error500 : MizColors.gray900;
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(MizRadius.md),
      child: ConstrainedBox(
        constraints: const BoxConstraints(minHeight: 48),
        child: Padding(
          padding: const EdgeInsets.symmetric(vertical: MizSpacing.s2),
          child: Row(
            children: [
              Icon(icon, size: 20, color: destructive ? MizColors.error500 : MizColors.gray700),
              const SizedBox(width: MizSpacing.s3),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      title,
                      style: miz.text.md.copyWith(fontWeight: FontWeight.w500, color: fg),
                    ),
                    if (subtitle != null) Text(subtitle!, style: miz.text.sm.copyWith(color: MizSemanticColors.textMuted)),
                  ],
                ),
              ),
              if (value != null) Text(value!, style: miz.text.sm.copyWith(color: MizSemanticColors.textMuted)),
              if (trailing != null)
                trailing!
              else if (!destructive) ...[
                const SizedBox(width: MizSpacing.s2),
                Transform.flip(
                  flipX: Directionality.of(context) == TextDirection.rtl,
                  child: const Icon(Iconsax.arrow_right_3_copy, size: 16, color: MizColors.gray500),
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }
}

/// Titled group of [MizSettingsTile]s ("Security & Privacy", "App Settings"…).
class MizSettingsSection extends StatelessWidget {
  const MizSettingsSection({super.key, required this.children, this.title});
  final String? title;
  final List<Widget> children;

  @override
  Widget build(BuildContext context) {
    return MizSectionCard(title: title, outsideTitle: true, children: children);
  }
}

/// "App Version  1.0.3" footer.
class MizAppVersion extends StatelessWidget {
  const MizAppVersion({super.key, required this.version, this.label = 'App Version'});
  final String version;
  final String label;

  @override
  Widget build(BuildContext context) {
    final s = context.miz.text.sm.copyWith(color: MizSemanticColors.textMuted);
    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: MizSpacing.s1, vertical: MizSpacing.s2),
      child: Row(
        children: [
          Text(label, style: s),
          const Spacer(),
          Text(version, style: s),
        ],
      ),
    );
  }
}
