---
"@platforma-open/milaboratories.3d-structure-based-liabilities": patch
"@platforma-open/milaboratories.3d-structure-based-liabilities.workflow": patch
"@platforma-open/milaboratories.3d-structure-based-liabilities.kind": patch
---

The liabilities analysis requests memory from the total size of the PDB files instead of a fixed 4 GiB, so large structure sets get the memory they need while small ones keep the 4 GiB minimum. A step that runs out of memory now retries up to twice, each time with double the memory.
