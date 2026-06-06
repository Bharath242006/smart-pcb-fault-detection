"""Domain knowledge for root cause and repair recommendation agents."""

ROOT_CAUSES = {
    "Broken Track": "Likely caused by mechanical stress during assembly, improper handling, or etching defects during PCB fabrication.",
    "Missing Component": "Pick-and-place omission, reel exhaustion, or BOM mismatch during SMT line setup.",
    "Short Circuit": "Solder bridge between adjacent pads, flux residue, or damaged solder mask.",
    "Open Circuit": "Incomplete solder joint, lifted pad, or fractured via connection.",
    "Solder Bridge": "Excessive solder paste deposition, misaligned stencil, or reflow profile issues.",
    "Excess Solder": "Stencil aperture oversize or incorrect paste volume calibration.",
    "Missing Pad": "Etching undercut, drill misalignment, or pad peel-off from thermal stress.",
    "Damaged Trace": "ESD damage, probe scratching during ICT, or chemical contamination.",
    "Burnt Area": "Overcurrent event, incorrect component rating, or thermal runaway near power stage.",
    "Component Misalignment": "Placement offset beyond tolerance, vision system calibration drift, or nozzle wear.",
}

REPAIR_SUGGESTIONS = {
    "Broken Track": "Bridge trace with fine wire jumper and epoxy encapsulation. Verify continuity with multimeter.",
    "Missing Component": "Install correct component per BOM. Reflow with profile matching package type.",
    "Short Circuit": "Remove bridge with solder wick. Inspect under microscope. Re-test isolation.",
    "Open Circuit": "Reflow affected joint. If pad lifted, consider trace repair or board replacement.",
    "Solder Bridge": "Apply flux and wick excess solder. Clean with IPA. AOI re-inspection required.",
    "Excess Solder": "Desolder excess using hot air at controlled temperature. Verify joint fillet IPC-A-610.",
    "Missing Pad": "Rebuild pad with copper foil and adhesive. May require board swap for high-reliability apps.",
    "Damaged Trace": "Scrape conformal coating, jumper repair, conformal re-coat after verification.",
    "Burnt Area": "Replace damaged components and surrounding charred laminate. Root cause power analysis mandatory.",
    "Component Misalignment": "Remove and re-place with vision alignment. Check feeder and nozzle maintenance log.",
}

SEVERITY_INSIGHTS = {
    "critical": "Immediate production halt recommended for this board lot.",
    "high": "Quarantine board and perform batch traceability review.",
    "medium": "Rework station repair acceptable with QA sign-off.",
    "low": "Monitor in next inspection cycle; cosmetic or minor process drift.",
}
