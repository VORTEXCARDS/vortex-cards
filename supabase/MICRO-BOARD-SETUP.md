# VORTEX UNIT Micro Board setup

The board code is committed to the repository. Two Supabase-side steps are still required before listings, support conversations and moderation can work against the live database.

## 1. Apply the database script

1. Open the Supabase project for VORTEX UNIT.
2. Open SQL Editor and create a new query.
3. Open the file supabase/micro-board-complete.sql in this repository.
4. Copy the complete file into the SQL Editor and run it once.
5. Confirm that the query finishes without errors.

The script creates:
- public active listings and private ownership of each listing;
- database-side minimum amount validation (USD equivalent of at least $1);
- server-side 5% price-difference calculation;
- moderator roles, listing reports and moderation audit;
- private support conversations between a user and the VORTEX team.

It does not create wallets, escrow, payments, or transfers.

## 2. Deploy the quote Edge Function

The browser calls a Supabase Edge Function named micro-board-rates. This function obtains current reference prices from CoinGecko and writes a short-lived snapshot into the protected micro_board_asset_rates table. The database uses that snapshot to validate the $1 minimum and calculate the 5% difference itself.

In the Supabase Dashboard:
1. Open Edge Functions.
2. Choose Deploy a new function and use the editor.
3. Set the function name to micro-board-rates.
4. Copy the full source from supabase/functions/micro-board-rates/index.ts into the editor.
5. Deploy the function.

The function uses the Supabase Edge Function environment variables SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY. Do not put the service-role key in the website code or share it.

## 3. First administrator and moderators

- Existing VORTEX administrators keep their existing public.is_admin() permissions.
- An administrator opens the listings board and adds a moderator by the user's UUID.
- The administrator can find the UUID in the existing registered-users section of the admin panel.
- Moderators can hide/restore listings, process reports, and reply to private support requests. They cannot appoint other moderators.

## 4. Important operational limits

- Coin prices are supplied by CoinGecko. If the provider is unavailable or a quote is older than 10 minutes, the database refuses new listings rather than using a stale price.
- A listing is an advertisement only. The platform does not receive, hold, route, or settle cryptocurrency.
- The 5% is displayed as a difference in the requested amount. It is not collected by VORTEX UNIT.
- Before opening the service publicly, have the exact marketplace workflow and Ukrainian legal status reviewed by a qualified lawyer.
