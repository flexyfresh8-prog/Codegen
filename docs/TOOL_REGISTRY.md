# NTH Forge V2 — Tool Registry Reference (39 Tools)

Every tool in `src/tools/tool-registry.js` exposes a typed `inputSchema`, `outputSchema`, error handling, and execution timing (`durationMs`).

| Category | Tools |
| :--- | :--- |
| **Virtual File System** | `create_file`, `read_file`, `edit_file`, `delete_file`, `rename_file`, `move_file`, `copy_file`, `list_files`, `search_code` |
| **Component Registry** | `search_components`, `inspect_component`, `install_local_component`, `resolve_dependencies` |
| **NLU, Design & Synthesis** | `parse_requirements`, `create_plan`, `validate_plan`, `generate_logic`, `generate_layout`, `generate_styles` |
| **Compilation & Execution** | `execute_javascript`, `execute_supported_program`, `compile_typescript`, `compile_react` |
| **Inspection & Validation** | `inspect_dom`, `inspect_styles`, `inspect_layout`, `inspect_accessibility`, `capture_console`, `capture_errors`, `validate_syntax`, `run_tests`, `benchmark_performance`, `repair_code`, `inspect_dependencies` |
| **Preview, Export & Snapshots** | `preview_project`, `export_project`, `create_snapshot`, `restore_snapshot`, `compare_versions` |

New tools can be registered at runtime via `toolRegistry.register({ name, description, inputSchema, outputSchema, execute })` without modifying the reasoning engine.
