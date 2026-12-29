# App targets

The app uses the `target` query parameter to identify its distribution market.
The value is retained across in-app navigation and sent with API requests.

| Target value | Market | Behavior |
| --- | --- | --- |
| `googleplay` | Google Play | Default target; uses the existing SEP payment gateway |
| `myket` | مایکت | Store-specific target; payment is coming soon |
| `bazaar` | بازار | Store-specific target; payment is coming soon |
| omitted, `null`, or `none` | Google Play | Resolves to the default target and existing SEP gateway |

Payment flows for Myket and Bazaar respond with `به زودی !`. Google Play and
the default/null target continue to use the existing SEP gateway.
