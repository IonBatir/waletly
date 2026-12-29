# Design

The tokens live in the `@theme` block of [`src/app/globals.css`](src/app/globals.css), which is the source of truth. This page explains how to use them.

## Principles

- **Numbers first.** Balances and amounts are the largest or heaviest text in their group. Labels are small and grey.
- **One accent.** Blue marks the main action, the active page and focus. Nothing else is blue for decoration.
- **Color never stands alone.** Green and red amounts also carry a plus or minus sign.
- **Flat surfaces.** Cards are white with a thin border. Shadows are for dialogs and toasts.

## Main tokens

| Use | Token |
|---|---|
| Main action, active state | `primary`, `primary-active` |
| Page and card backgrounds | `surface`, `surface-container-lowest` |
| Text | `on-surface`, `on-surface-variant` |
| Borders | `outline-variant` |
| Income, expense | `semantic-up`, `semantic-down` |

## Type

Inter for the interface, Geist Mono for amounts in lists and forms.

## Shapes

Cards and dialogs have a 24px radius, fields 12px, and buttons are fully rounded.

## Layout

Content is at most 1200px wide. From 768px there is a sidebar; below that, a bar at the bottom of the screen.

## Forms

Every field has a visible label tied to its input. Errors appear under the field and are announced by screen readers. Dialogs close with Escape.
