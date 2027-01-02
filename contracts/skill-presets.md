# Canvas skill presets

## Canvas node interactions

Click or press Enter on a node to read its output in a modal. Before a run or when a step is skipped, show the state explicitly. Read only values from the current execution or the matching Tracker revision. Never invoke a model, run an action or fabricate intermediate rows when inspecting a step. Native sheets, documents and human review keep their own viewers. Only Edit opens the configuration panel, from the result or the node menu. Locked steps remain read-only. Manage connections on the graph.

A Studio workspace can store up to 100 named node configurations in the existing versioned `Change.items.presets` array. Anonymous sessions use employee-scoped browser storage. A preset has a stable UUID, a name, a tool key, and optional, bounded settings. The library reads a snapshot and writes through the existing conflict checks. A successful write is required before reporting success.

- Canvas presets use `skill` with a Studio skill key. Only allowlisted parameters travel with the node, such as a template, a filter, the mode of a branch, a messaging channel, a validated recipe or report rules. Source rows, attachments, table contents, credentials, graph identifiers, wires and run state stay out of the library.
- Tracker presets carry a `tracker` key. Only the filter parameters and reminder settings can travel with their matching step. Extract and summary share the Canvas skills for information extraction and conversation summarization. Approval presets always create an unconnected gate with no decision.
- Optional `profile` on a skill, a draft node or a Tracker AI step contains a prompt of up to 2,000 characters and a model preference from a closed list. Each task has a default instruction. Model options depend on the skill and the branch mode. The server validates the same constraints on saves and execution. Offline previews continue to use sample adapters. No API key, provider URL or executable code is accepted as a setting.
- Reusing a skill creates a new instance with fresh ports. For a unique node already on a Tracker, apply its parameters to the matching node without changing its wiring. Removing a preset leaves existing workflows intact. A fixed recording or an in-progress review cannot be edited.

## Semantic analysis for the sample rankings

Public Studio calls POST `/api/pa/learn/skill-analysis` with the normal Recorder session, a bounded array of synthetic texts, task, prompt and model alias. Tasks are summary (Qwen Plus or Kimi Pro), sentiment and ranking commentary (Qwen Flash or Nemotron Super). Each response contains one checked value per input index and the resolved alias. Each batch consumes the existing generation budget. No browser-supplied endpoint, tool call, source URL or arbitrary model ID is accepted. The model only describes the calculated score. It cannot replace the score, identity, review decisions or evidence links.

Inputs and outputs are joined by post link or call ID. Supplier sentiment is rounded to the nearest integer after adding two neutral observations. Calls receive 25 points per verified phrase check. Manual and scheduled runs use the same configuration. Review pauses retain the semantic outputs already used. A missing or invalid response uses a visibly labelled sample result for automatic routing. Explicit model failures stop the run.
