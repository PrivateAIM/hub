# Projects

Projects are collaborative research units in FLAME Hub. They group analyses, nodes, and data requirements into a single organizational context.

## Overview

![Projects overview](/images/hub_proposal.png)

The **Outgoing** page lists the projects of your realm. Four boxes above the list count them by the approval of their nodes, whatever search or filter is set:

| Box | Counts the projects |
|-----|---------------------|
| **Total** | of the realm |
| **Approved** | whose nodes have all approved |
| **Rejected** | that at least one node rejected |
| **Pending** | that no node rejected and at least one has not decided on yet |

A project without nodes counts in the total only. Select a box to list only its projects. **Total**, or the selected box once more, removes this filter again; a search stays in place. The **Status** filter does the same, and the choice is part of the page address.

The **Incoming** page lists the projects that want nodes of your realm to join, including projects of your own realm. Four boxes above the list count all these requests, whatever filter is set: in total, approved, rejected and pending. They filter the list as on the **Outgoing** page; it opens with the pending requests.

## Creating a Project

![Create project](/images/hub_proposal_create.png)

A project defines:
- **Name** and description
- **Selected nodes** — the institutions participating in the analysis
- **Risk assessment** — evaluation of data sensitivity and privacy requirements

### Naming

Like analyses, projects have two name fields:

- **`name`** — a unique, URL-friendly identifier (lowercase letters, digits and the characters `-`, `_`, `.`; no whitespace). It is **required** and must be unique. If you do not provide one when creating a project, a readable name is **generated automatically** (e.g. `brave-otter-1a2b3c`); the create form also pre-fills an editable suggestion.
- **`displayName`** — an optional, free-form human-readable label. When set, it is shown in the UI in place of the `name`.

Once created, a project enters a pending state and requires [administrator approval](/guide/user/approval) before analyses can be added (unless approval is disabled in development).

## Project Page

| Tab | Shows |
|-----|-------|
| **Overview** | Analyses by [state](/guide/user/analyses#states-in-the-interface), the latest analyses, the nodes and the project details |
| **Analyses** | [Outgoing](/guide/user/analyses#finding-an-analysis) analyses of the project, and incoming ones that ask your nodes for approval |
| **Nodes** | The assigned nodes with type, approval, comment and last change |
| **Settings** | Name, description and master image |

A tab you may not open is hidden. The pages follow changes by others while they are open. Text you have typed but not saved in the settings stays.

## Project Nodes

Nodes are assigned to projects via `ProjectNode` associations. Only nodes assigned to a project can participate in that project's analyses.

Users of the project's realm with the `project_update` permission manage them on the **Nodes** tab:

- **Add nodes** opens a list of the visible nodes that are not assigned yet. Several can be added at once. A node that could not be added stays selected and shows the reason.
- The bin removes a node from the project after a confirmation.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/projects` | List projects |
| `POST` | `/projects` | Create project |
| `GET` | `/projects/:id` | Get project details |
| `PUT` | `/projects/:id` | Update project |
| `DELETE` | `/projects/:id` | Delete project |
| `GET` | `/project-nodes` | List project-node associations |
| `POST` | `/project-nodes` | Assign node to project |
| `DELETE` | `/project-nodes/:id` | Remove node from project |
