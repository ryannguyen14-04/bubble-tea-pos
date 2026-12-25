# Bubble tea point of sale

Take drink orders through a local web form, validate quantities and store receipts in SQLite.

**Node.js 24 · SQLite** · Project milestone May 2026

## Run locally

From the repository directory, run

~~~sh
node tea.test.js
node tea.js
~~~

## What to check

Open [the counter](http://127.0.0.1:8080) and order two Taro drinks for $10.50. Prices use integer cents. Orders reset when the server stops. The demo takes no payments.

## Data flow

```mermaid
flowchart LR
  A["Order form"] --> B["Server validation"] --> C["SQLite receipt"]
```

## Validation

The Node test confirmed a $10.50 receipt for two Taro drinks and rejected four invalid quantities and an unknown drink.

## Design decision

Fractional currency creates rounding risk. All prices are stored as integer cents.

## Next step

Add a transaction for stock checks and deductions.

---

Standalone reconstruction using sample inputs. [Engineering portfolio](https://ryannguyen14-04.github.io/)
