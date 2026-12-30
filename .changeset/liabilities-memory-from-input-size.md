---
"@platforma-open/milaboratories.3d-structure-based-liabilities": patch
"@platforma-open/milaboratories.3d-structure-based-liabilities.workflow": patch
"@platforma-open/milaboratories.3d-structure-based-liabilities.kind": patch
---

Liability analysis now sizes memory from the total size of the PDB files, with a 4 GiB minimum. On supported queues, analysis can retry twice after an out-of-memory failure, doubling memory each time.
