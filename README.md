# Fylde Mini – Developer Assignment

## About the Project

This is a small online pharmacy project. My task was to review the code, find and fix bugs, and implement the pharmacy dispatch date function.

## Bugs Fixed

1. **Price lock:** Fixed the price lock so it expires after 25 days.
2. **VAT calculation:** Corrected the VAT calculation because product prices already include VAT.
3. **Order total:** Fixed the delivery fee calculation so the final order total is correct.
4. **Order privacy:** Added a check so customers can only view their own orders.
5. **Duplicate payments:** Prevented the same payment notification from giving referral credit more than once.
6. **Referral rewards:** Made sure referral credit is only given for the customer's first paid order.
7. **Quantity validation:** Added checks to prevent zero, negative, and decimal quantities.

## Dispatch Date

I implemented the `nextDispatchDate` function.

It checks UK time, including GMT and BST. Orders approved before 12:00 can be dispatched on the same day. Orders approved at or after 12:00 move to the next working day.

It also skips weekends and pharmacy closure dates.

## Tests

I added extra tests for the dispatch date, price lock, order privacy, referral rewards, and quantity validation.

All 21 tests passed.

To run the tests:

```bash
npm test