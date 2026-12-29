# Dashboard

The first page after the login shows what runs in your realm. The numbers count the projects and analyses of your own realm; the nodes card counts every node you can see.

## Entity Cards

Each card shows the current total and how many were created in the selected time range. All but the first also show how the total splits up. The time range (24 hours, 7, 30 or 90 days, in UTC) applies to the "+N" numbers only, never to the totals.

| Card | Counts | Split |
|------|--------|-------|
| Projects | Projects of your realm | – |
| Project approvals | Nodes assigned to projects, where the project or the node belongs to your realm | Approved, pending, rejected |
| Analyses | Analyses of your realm | [State of an analysis](/guide/user/analyses#states-in-the-interface) |
| Analysis approvals | Nodes assigned to analyses, where the analysis or the node belongs to your realm | Approved, pending, rejected |
| Nodes | All visible nodes | Online, offline |

A card you may not read is hidden.

## Analyses

Below the cards, a list shows the analyses in progress or the latest ones, with their [progress](/guide/user/analyses#progress).

The page updates itself once a minute while its tab is visible. The Hub caches the numbers of the cards for up to a minute, so a change can take about two minutes to show.
