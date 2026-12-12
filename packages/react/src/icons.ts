/*
 * Iconsax icons (the set Figma calls "vuesax"), adapted for React 19.
 * iconsax-react ships its defaults (color, size) via `defaultProps`, which React 19 ignores,
 * so bare <Icon /> rendered with no stroke. `withDefaults` restores currentColor + 24px.
 * Import icons from '@miz/react' (or this file), not from 'iconsax-react' directly.
 */
import * as Iconsax from 'iconsax-react';
import { createElement, forwardRef, type ComponentType, type SVGProps } from 'react';

export type IconVariant = 'Linear' | 'Outline' | 'Broken' | 'Bold' | 'Bulk' | 'TwoTone';
export interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'ref'> {
  size?: number | string;
  color?: string;
  variant?: IconVariant;
}
export type Icon = ComponentType<IconProps>;

export function withDefaults(Base: unknown, name: string): Icon {
  const Wrapped = forwardRef<SVGSVGElement, IconProps>(function MizIcon({ size = 24, color = 'currentColor', variant = 'Linear', ...rest }, ref) {
    return createElement(Base as ComponentType<IconProps & { ref?: unknown }>, { size, color, variant, ref, ...rest });
  });
  Wrapped.displayName = name;
  return Wrapped as unknown as Icon;
}

const cache = new Map<string, Icon>();
/** Any of the ~1,000 Iconsax icons by name, with React 19-safe defaults: getIcon('Wallet3'). */
export function getIcon(name: keyof typeof Iconsax): Icon {
  let icon = cache.get(name);
  if (!icon) cache.set(name, (icon = withDefaults(Iconsax[name], name)));
  return icon;
}

export const Activity = withDefaults(Iconsax.Activity, 'Activity');
export const Add = withDefaults(Iconsax.Add, 'Add');
export const AddCircle = withDefaults(Iconsax.AddCircle, 'AddCircle');
export const ArrowDown = withDefaults(Iconsax.ArrowDown, 'ArrowDown');
export const ArrowDown2 = withDefaults(Iconsax.ArrowDown2, 'ArrowDown2');
export const ArrowLeft = withDefaults(Iconsax.ArrowLeft, 'ArrowLeft');
export const ArrowLeft2 = withDefaults(Iconsax.ArrowLeft2, 'ArrowLeft2');
export const ArrowRight = withDefaults(Iconsax.ArrowRight, 'ArrowRight');
export const ArrowRight2 = withDefaults(Iconsax.ArrowRight2, 'ArrowRight2');
export const ArrowRotateLeft = withDefaults(Iconsax.ArrowRotateLeft, 'ArrowRotateLeft');
export const ArrowSwapHorizontal = withDefaults(Iconsax.ArrowSwapHorizontal, 'ArrowSwapHorizontal');
export const ArrowUp = withDefaults(Iconsax.ArrowUp, 'ArrowUp');
export const Award = withDefaults(Iconsax.Award, 'Award');
export const Bank = withDefaults(Iconsax.Bank, 'Bank');
export const Box = withDefaults(Iconsax.Box, 'Box');
export const Briefcase = withDefaults(Iconsax.Briefcase, 'Briefcase');
export const Calendar = withDefaults(Iconsax.Calendar, 'Calendar');
export const CalendarEdit = withDefaults(Iconsax.CalendarEdit, 'CalendarEdit');
export const CardPos = withDefaults(Iconsax.CardPos, 'CardPos');
export const Cards = withDefaults(Iconsax.Cards, 'Cards');
export const Category = withDefaults(Iconsax.Category, 'Category');
export const Chart = withDefaults(Iconsax.Chart, 'Chart');
export const Clock = withDefaults(Iconsax.Clock, 'Clock');
export const CloseCircle = withDefaults(Iconsax.CloseCircle, 'CloseCircle');
export const CloudCross = withDefaults(Iconsax.CloudCross, 'CloudCross');
export const Code = withDefaults(Iconsax.Code, 'Code');
export const Command = withDefaults(Iconsax.Command, 'Command');
export const ConvertCard = withDefaults(Iconsax.ConvertCard, 'ConvertCard');
export const Copy = withDefaults(Iconsax.Copy, 'Copy');
export const Crown1 = withDefaults(Iconsax.Crown1, 'Crown1');
export const Danger = withDefaults(Iconsax.Danger, 'Danger');
export const Diagram = withDefaults(Iconsax.Diagram, 'Diagram');
export const DirectSend = withDefaults(Iconsax.DirectSend, 'DirectSend');
export const DocumentDownload = withDefaults(Iconsax.DocumentDownload, 'DocumentDownload');
export const DocumentText = withDefaults(Iconsax.DocumentText, 'DocumentText');
export const DocumentText1 = withDefaults(Iconsax.DocumentText1, 'DocumentText1');
export const Edit2 = withDefaults(Iconsax.Edit2, 'Edit2');
export const Element3 = withDefaults(Iconsax.Element3, 'Element3');
export const EmptyWallet = withDefaults(Iconsax.EmptyWallet, 'EmptyWallet');
export const Export = withDefaults(Iconsax.Export, 'Export');
export const ExportCurve = withDefaults(Iconsax.ExportCurve, 'ExportCurve');
export const Eye = withDefaults(Iconsax.Eye, 'Eye');
export const EyeSlash = withDefaults(Iconsax.EyeSlash, 'EyeSlash');
export const Filter = withDefaults(Iconsax.Filter, 'Filter');
export const Flash = withDefaults(Iconsax.Flash, 'Flash');
export const Global = withDefaults(Iconsax.Global, 'Global');
export const Grid1 = withDefaults(Iconsax.Grid1, 'Grid1');
export const Home2 = withDefaults(Iconsax.Home2, 'Home2');
export const InfoCircle = withDefaults(Iconsax.InfoCircle, 'InfoCircle');
export const Key = withDefaults(Iconsax.Key, 'Key');
export const KeySquare = withDefaults(Iconsax.KeySquare, 'KeySquare');
export const LanguageSquare = withDefaults(Iconsax.LanguageSquare, 'LanguageSquare');
export const Link = withDefaults(Iconsax.Link, 'Link');
export const Link2 = withDefaults(Iconsax.Link2, 'Link2');
export const Lock1 = withDefaults(Iconsax.Lock1, 'Lock1');
export const Logout = withDefaults(Iconsax.Logout, 'Logout');
export const MedalStar = withDefaults(Iconsax.MedalStar, 'MedalStar');
export const Minus = withDefaults(Iconsax.Minus, 'Minus');
export const MoneyRecive = withDefaults(Iconsax.MoneyRecive, 'MoneyRecive');
export const MoneySend = withDefaults(Iconsax.MoneySend, 'MoneySend');
export const Monitor = withDefaults(Iconsax.Monitor, 'Monitor');
export const Moon = withDefaults(Iconsax.Moon, 'Moon');
export const More = withDefaults(Iconsax.More, 'More');
export const Notification = withDefaults(Iconsax.Notification, 'Notification');
export const People = withDefaults(Iconsax.People, 'People');
export const Personalcard = withDefaults(Iconsax.Personalcard, 'Personalcard');
export const Profile2User = withDefaults(Iconsax.Profile2User, 'Profile2User');
export const Receipt2 = withDefaults(Iconsax.Receipt2, 'Receipt2');
export const ReceiptItem = withDefaults(Iconsax.ReceiptItem, 'ReceiptItem');
export const Refresh2 = withDefaults(Iconsax.Refresh2, 'Refresh2');
export const Repeat = withDefaults(Iconsax.Repeat, 'Repeat');
export const Scan = withDefaults(Iconsax.Scan, 'Scan');
export const ScanBarcode = withDefaults(Iconsax.ScanBarcode, 'ScanBarcode');
export const SearchNormal1 = withDefaults(Iconsax.SearchNormal1, 'SearchNormal1');
export const Setting2 = withDefaults(Iconsax.Setting2, 'Setting2');
export const Share = withDefaults(Iconsax.Share, 'Share');
export const ShieldTick = withDefaults(Iconsax.ShieldTick, 'ShieldTick');
export const Shop = withDefaults(Iconsax.Shop, 'Shop');
export const SidebarLeft = withDefaults(Iconsax.SidebarLeft, 'SidebarLeft');
export const Slash = withDefaults(Iconsax.Slash, 'Slash');
export const Sms = withDefaults(Iconsax.Sms, 'Sms');
export const Sort = withDefaults(Iconsax.Sort, 'Sort');
export const Sun1 = withDefaults(Iconsax.Sun1, 'Sun1');
export const TickCircle = withDefaults(Iconsax.TickCircle, 'TickCircle');
export const Timer1 = withDefaults(Iconsax.Timer1, 'Timer1');
export const Trash = withDefaults(Iconsax.Trash, 'Trash');
export const TrendUp = withDefaults(Iconsax.TrendUp, 'TrendUp');
export const User = withDefaults(Iconsax.User, 'User');
export const UserAdd = withDefaults(Iconsax.UserAdd, 'UserAdd');
export const Wallet = withDefaults(Iconsax.Wallet, 'Wallet');
export const Wallet3 = withDefaults(Iconsax.Wallet3, 'Wallet3');
export const Warning2 = withDefaults(Iconsax.Warning2, 'Warning2');
export const Wifi = withDefaults(Iconsax.Wifi, 'Wifi');
export const WifiSquare = withDefaults(Iconsax.WifiSquare, 'WifiSquare');
export const Youtube = withDefaults(Iconsax.Youtube, 'Youtube');
