# ProofBench v3.0.0

**Know what to do. Know how to do it. Prove you did it.**

Green Shoe Garage · Private release · Content 2026.12.23-r3 · Backup schema 3

## Launch

Extract the ZIP first. Open [web/index.html](web/index.html) in a current browser with JavaScript enabled. The separate single-file download contains the same bytes. Save it to a stable location and open it in a full browser. A document preview may disable scripts, storage, dialogs or downloads.

For a tour of v3, choose **Industry & reporting → Try all 10 paths**. The fictional Summit Signal training project has 148 exercises. Open **Overview → Walkthroughs** to follow a bracket through first article inspection. Look under **Registers** for an applicability decision and a site comparison. In **Reports**, limit a review packet to Aerospace quality. The ready-made [ten-path backup](examples/FICTIONAL-ten-paths.json) can also be imported.

For a smaller example, choose **Try a fictional example → Overview → Shared practices**. Check how one record supports the deployment timing decision while leaving the shipment authorization unresolved. To explore the 88 core exercises, use **Projects → Import project** with [the four-framework example](examples/FICTIONAL-four-frameworks.json). Review the preview and restore as a new copy.

**Upgrading from v1 or v2** — Keep the original HTML and export a JSON backup there. In v3 choose **Import project**, inspect the preview, then **Restore as new copy**. When both versions can see the same local storage, **Copy from v1** or **Copy from v2** is also available under Projects. The original stays intact. The copy keeps its catalog until you choose **Scope → Review additions → Adopt expanded content**. Add another path under **Edit request & dates**. Earlier readers cannot open schema 3 backups.

To practice correcting an exception, choose **Try a fictional example → Rehearse → Release 2.4.7**. Inspect the three checks, then choose Findings and open the closed approval exception to compare the subsequent release. Use **Projects** to return home and start fresh.

For private static hosting, copy only the contents of `web/` to the target directory. A nested path works. Serve the HTML as UTF-8 over HTTPS on a dedicated, access-controlled origin. For a loopback-only test from this extracted directory, run the following command.

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory web
```

Open [http://127.0.0.1:8080/](http://127.0.0.1:8080/). Stop the server with Ctrl+C. The loaded page operates offline. To launch offline after closing a hosted tab, use a local copy and transfer work via JSON. There is no service worker, server database, account, synchronizer, telemetry or automatic retrieval of evidence. Optional publisher links open only if selected. No build step is needed to run the app.

## Working safely

- Pick the customer’s request. Name the work and confirm the applicable frameworks, categories and dates. The four core paths cover selected SOC 2, ISO 9001, ISO/IEC 27001 and ISO/IEC 17025 topics. Six more cover aerospace quality, US medical devices, CMMC, industrial cybersecurity, SOC 1 and SOC 3. Combine paths only where the scope, event window and audience permit.
- For CMMC use only public or fictional training examples. Exclude Federal Contract Information, Controlled Unclassified Information and sensitive metadata. For medical devices use fictional or de-identified examples. Omit patient and device identifiers. Leave credentials, restricted drawings and plant details in authorized systems.
- **Exchange** supports opt-in CSV workflows using ProofBench templates. Map the fields manually for BenchBoss actions and Arrowhead test references. No live connection or native file compatibility is assumed.
- Practice answers autosave immediately. Submit forms to apply a group of changes. Wait for **Saved locally**. Use a single editing tab for each project.
- Browser storage belongs to the browser profile and origin. A local file can have path-specific storage. Moving the file, changing the hosting scheme or port, clearing site data, private browsing and storage quotas can all affect persistence. Other code on the same origin can access local data. Keep references minimal.
- Download **Backup** before changing devices, paths or browsers. Store JSON privately. It contains names, references, previous field values, notes and review history. External documents stay in the original repository. If a write fails, keep the tab open, download the in-memory backup and retry after fixing storage. A conflicting tab must be reconciled manually. Restore from **Projects → Import project**, inspect the preview and choose **Restore as new copy**.
- Never use the backup, management brief or action-plan CSV as the selective reviewer packet. Review the packet preview, including exclusions, identifiers and any optional free text, before disclosure. Use browser Print to save PDF with headers and footers disabled. A local record cannot authenticate a person, signature, document or past event.

## Package map

| Location | Contents |
| --- | --- |
| [docs/GUIDE.md](docs/GUIDE.md) | First assessment, correction, retest and controlled export |
| [docs/INTERCHANGE.md](docs/INTERCHANGE.md) | CSV columns, validation, schema and data handling |
| [docs/FRAMEWORKS.md](docs/FRAMEWORKS.md) and [docs/SOURCES.md](docs/SOURCES.md) | Expanded and inherited topics, editions, sources and professional questions |
| [docs/SECTORS.md](docs/SECTORS.md) | Sources, working examples and limits for six new paths |
| [docs/REGISTERS.md](docs/REGISTERS.md) | Statement of Applicability and laboratory comparisons |
| [docs/EXCHANGE.md](docs/EXCHANGE.md) | Action handoffs, conflict review and pending test references |
| [docs/ASSURANCE.md](docs/ASSURANCE.md) | Risk matrix, treatment, policy generation, approval and review |
| [docs/SIMULATOR.md](docs/SIMULATOR.md) | Rules, sampling, mock interviews, findings and follow-up |
| [docs/CHANGELOG.md](docs/CHANGELOG.md) | Ten development batches and upgrade decisions |
| [docs/VERIFICATION.md](docs/VERIFICATION.md) | Executed checks, engineering decisions and test limits |
| [docs/ROADMAP.md](docs/ROADMAP.md) | Delivered scope and future ideas |
| `examples/` | Four fictional backup projects and a working event CSV |
| `templates/` | Buyer, event, BenchBoss and Arrowhead CSV layouts |
| `src/` | Plain JavaScript, CSS, shell, embedded drawing and licensed font subsets |
| `tests/` | Deterministic checks and browser test scripts |

## Rebuild and test

Run `python3 build.py` from the release directory. This assembles the HTML from the source in a fixed order without a package manager or network. It overwrites only the generated `web/index.html`. The bundled Inter and DM Sans webfont subsets use the SIL Open Font License. Notices are in `src/fonts/` and the single-file build.

The engine tests require Node.js 22+ and Python 3. Browser tests use Python Playwright with Chromium and WebKit. The print test also uses PyMuPDF. Test tooling is separate from the app. Install those dependencies in a development environment before testing. To select a local Chromium executable, set `PB_CHROMIUM` to its absolute path. The interactive tests except storage, hosting and print default to Playwright WebKit when this variable is unset. The storage test tries Chromium first and falls back to WebKit. Hosting and PDF tests use Chromium. See the verification notes for tested versions.

```sh
node tests/examples.js
node tests/frameworks.js
node tests/sectors.js
node tests/rehearse.js
node tests/simulator.js
python3 tests/reports.py
python3 tests/storage.py
python3 tests/workflows.py
python3 tests/rehearse_ui.py
python3 tests/simulator_ui.py
python3 tests/assurance.py
python3 tests/collection_ui.py
python3 tests/multiframe.py
python3 tests/migration.py
python3 tests/upgrade_v2.py
python3 tests/registers_ui.py
python3 tests/walkthrough_ui.py
python3 tests/exchange_ui.py
python3 tests/print_ui.py
python3 tests/hosting.py
```

All exercises use fictional data. The hosting test binds an ephemeral loopback port. The print test writes temporary reports and PDFs. The optional `--print-check` switch for `tests/reports.py` uses WeasyPrint and PyMuPDF as a second rendering check.

ProofBench is internal readiness material. Confirm the engagement, edition, scope and evidence requirements with the appropriate professional.
