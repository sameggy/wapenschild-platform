import type { Locale } from "./types";

export interface Dictionary {
  nav: {
    create: string;
    studio: string;
    dossier: string;
    shop: string;
    startCta: string;
    cart: string;
    openCart: string;
    openMenu: string;
    closeMenu: string;
    languageLabel: string;
    mainNavLabel: string;
    mobileNavLabel: string;
  };
  footer: {
    description: string;
    navLabel: string;
    links: {
      create: string;
      studio: string;
      dossier: string;
      shop: string;
      examples: string;
    };
    legalNote: string;
    legalNavLabel: string;
    legalLinks: {
      terms: string;
      privacy: string;
      withdrawal: string;
      imprint: string;
    };
    legalTemplateNote: string;
    copyright: string;
  };
  landing: {
    heroEyebrow: string;
    heroTitle: string;
    heroSubtitle: string;
    surnameLabel: string;
    surnamePlaceholder: string;
    startButton: string;
    studioLink: string;
    howItWorksEyebrow: string;
    howItWorksTitle: string;
    howItWorksSubtitle: string;
    steps: readonly [
      { number: string; title: string; description: string },
      { number: string; title: string; description: string },
      { number: string; title: string; description: string },
    ];
    examplesEyebrow: string;
    examplesTitle: string;
    examplesSubtitle: string;
    inspectExampleCta: string;
    openInStudioCta: string;
    objectsEyebrow: string;
    objectsTitle: string;
    objectsSubtitle: string;
    exploreCollectionCta: string;
    closingEyebrow: string;
    closingTitle: string;
    closingSubtitle: string;
    closingCta: string;
    closingSecondaryCta: string;
  };
  wizard: {
    eyebrow: string;
    title: string;
    subtitle: string;
    stepPrefix: string;
    ofSeparator: string;
    back: string;
    next: string;
    skip: string;
    generating: string;
    aiBadge: string;
    localBadge: string;
    steps: {
      origin: { label: string; shortLabel: string; title: string; subtitle: string };
      values: { label: string; shortLabel: string; title: string; subtitle: string };
      motto: { label: string; shortLabel: string; title: string; subtitle: string };
      proposal: { label: string; shortLabel: string; title: string; subtitle: string };
    };
    origin: {
      familyNameLabel: string;
      familyNamePlaceholder: string;
      originPlaceLabel: string;
      originPlacePlaceholder: string;
      foundedYearLabel: string;
      foundedYearPlaceholder: string;
      craftLabel: string;
      craftPlaceholder: string;
      storyLabel: string;
      storyPlaceholder: string;
      etymologyHeading: string;
      etymologyLoading: string;
      etymologyExactBadge: string;
      etymologyAiBadge: string;
      etymologyRootBadge: string;
      etymologyLiteralLabel: string;
      etymologyMorphemesLabel: string;
      etymologySuggestedChargeLabel: string;
      etymologySuggestedTinctureLabel: string;
      etymologyEmptyHint: string;
    };
    values: {
      instruction: string;
      selectedLabel: string;
      minHint: string;
      maxHint: string;
    };
    motto: {
      instruction: string;
      suggestedHeading: string;
      refreshButton: string;
      refreshingButton: string;
      customLabel: string;
      customPlaceholder: string;
      latinCheckboxLabel: string;
      latinCheckboxHint: string;
      latinPreviewLabel: string;
      pillarsLabel: string;
      noMottoLabel: string;
      selectedBadge: string;
    };
    proposal: {
      revealEyebrow: string;
      revealTitle: string;
      revealSubtitle: string;
      recommendedBadge: string;
      alternativesHeading: string;
      alternativesSubtitle: string;
      selectInterpretation: string;
      selectedInterpretation: string;
      openDossierCta: string;
      refineInStudioCta: string;
      tinctureRulePassed: string;
      blazonLabel: string;
      elementsLabel: string;
      mottoLabel: string;
    };
  };
  studio: {
    eyebrow: string;
    title: string;
    loadingTitle: string;
    loadingSubtitle: string;
    tabs: {
      shield: { label: string; shortLabel: string };
      ordinary: { label: string; shortLabel: string };
      charges: { label: string; shortLabel: string };
      ornaments: { label: string; shortLabel: string };
      coach: { label: string; shortLabel: string };
      story: { label: string; shortLabel: string };
    };
    toolbar: {
      undo: string;
      redo: string;
      reset: string;
      variation: string;
      autoFix: string;
      save: string;
      saved: string;
      share: string;
      copied: string;
      viewDossier: string;
      orderObjects: string;
      renderModeLabel: string;
      renderColor: string;
      renderInk: string;
      renderGold: string;
      canvasLight: string;
      canvasDark: string;
    };
    coach: {
      title: string;
      passedTitle: string;
      passedDescription: string;
      warningTitle: string;
      errorTitle: string;
      autoFixButton: string;
      tinctureRuleLabel: string;
      balanceLabel: string;
      authenticityLabel: string;
      scoreLabel: string;
    };
    export: {
      svg: string;
      png: string;
      dossier: string;
      certificate: string;
      savedDesigns: string;
    };
  };
  result: {
    loadingTitle: string;
    loadingSubtitle: string;
    tabs: {
      dossier: string;
      certificate: string;
    };
    actions: {
      printPdf: string;
      downloadSvg: string;
      downloadPng: string;
      copyLink: string;
      linkCopied: string;
      editInStudio: string;
      startNew: string;
      enrichWithAi: string;
      enrichingWithAi: string;
      aiEnrichedBadge: string;
      generateIllustration: string;
      generatingIllustration: string;
      viewVector: string;
      viewIllustrated: string;
      downloadIllustration: string;
      renderColor: string;
      renderInk: string;
      renderGold: string;
    };
    dossier: {
      headerBrand: string;
      referenceLabel: string;
      sinceLabel: string;
      coatOfArmsOf: string;
      sections: {
        opening: { eyebrow: string; titlePrefix: string };
        etymology: {
          eyebrow: string;
          titlePrefix: string;
          literalMeaningLabel: string;
          originLabel: string;
          morphemesLabel: string;
        };
        heraldry: { eyebrow: string; title: string; subtitle: string };
        symbolism: {
          eyebrow: string;
          title: string;
          subtitle: string;
          metalBadge: string;
          colourBadge: string;
        };
        meaning: { eyebrow: string; title: string; subtitle: string };
        philosophy: {
          eyebrow: string;
          title: string;
          subtitle: string;
          latinNoteLabel: string;
          pillarsLabel: string;
        };
        blazon: {
          eyebrow: string;
          title: string;
          subtitle: string;
          technicalNote: string;
        };
      };
    };
    certificate: {
      eyebrow: string;
      subtitle: string;
      blazonHeading: string;
      mottoHeading: string;
      registrationNote: string;
      issuedBy: string;
    };
    shopStrip: {
      eyebrow: string;
      title: string;
      subtitle: string;
      viewAllCta: string;
      addToCartCta: string;
      addedFeedback: string;
    };
  };
  shop: {
    eyebrow: string;
    title: string;
    subtitle: string;
    usingCrestPrefix: string;
    customizeCrestLink: string;
    exampleCrestNotice: string;
    categories: {
      all: string;
      digital: string;
      prints: string;
      apparel: string;
      stationery: string;
    };
    product: {
      sizeLabel: string;
      colorLabel: string;
      frameLabel: string;
      finishLabel: string;
      specsLabel: string;
      fulfillmentLabel: string;
      addToCart: string;
      addedToCart: string;
      madeToOrderNote: string;
      instantDownloadNote: string;
    };
    cart: {
      title: string;
      emptyTitle: string;
      emptySubtitle: string;
      browseCollectionCta: string;
      remove: string;
      quantity: string;
      subtotal: string;
      shipping: string;
      shippingFree: string;
      shippingEstimate: string;
      shippingZoneLabel: string;
      vatIncluded: string;
      personalisedNote: string;
      total: string;
      emailLabel: string;
      emailPlaceholder: string;
      checkoutCta: string;
      checkingOut: string;
      close: string;
      itemsSingular: string;
      itemsPlural: string;
    };
    checkout: {
      confirmationEyebrow: string;
      confirmationTitle: string;
      confirmationSubtitle: string;
      orderReferenceLabel: string;
      fulfillmentSpecLabel: string;
      previewModeNotice: string;
      continueExploringCta: string;
      returnToDossierCta: string;
      errorMessage: string;
    };
    result: {
      paidTitle: string;
      pendingTitle: string;
      processingTitle: string;
      failedTitle: string;
      paidSubtitle: string;
      pendingSubtitle: string;
      processingSubtitle: string;
      failedSubtitle: string;
      orderLabel: string;
      downloadSvg: string;
      downloadPng: string;
      openDossier: string;
      backToShop: string;
      digitalReady: string;
      physicalNote: string;
      refresh: string;
      missingSession: string;
    };
    cancelled: {
      title: string;
      subtitle: string;
      backToShop: string;
    };
    craftsmanship: {
      eyebrow: string;
      title: string;
      shippingTitle: string;
      shippingText: string;
      archivalTitle: string;
      archivalText: string;
      embroideryTitle: string;
      embroideryText: string;
    };
  };
}

export const DICTIONARIES: Record<Locale, Dictionary> = {
  en: {
    nav: {
      create: "Create",
      studio: "Studio",
      dossier: "Dossier",
      shop: "Collection",
      startCta: "Design your crest",
      cart: "Cart",
      openCart: "Open cart",
      openMenu: "Open navigation menu",
      closeMenu: "Close navigation menu",
      languageLabel: "Language",
      mainNavLabel: "Primary navigation",
      mobileNavLabel: "Mobile navigation",
    },
    footer: {
      description:
        "European family heraldry, etymological research, and made-to-order heirloom objects crafted to classical heraldic rules.",
      navLabel: "Footer navigation",
      links: {
        create: "Create",
        studio: "Studio",
        dossier: "Dossier",
        shop: "Collection",
        examples: "Examples",
      },
      legalNote:
        "Burgher and personal family coats of arms may be freely assumed and borne across most European jurisdictions. Armorial provides bespoke heraldic design and documentation, and does not replace formal registration with national heraldic authorities (such as the College of Arms, Flemish Heraldic Council, or CBG).",
      legalNavLabel: "Legal",
      legalLinks: {
        terms: "Terms and conditions",
        privacy: "Privacy policy",
        withdrawal: "Withdrawal & returns",
        imprint: "Imprint",
      },
      legalTemplateNote:
        "The legal pages are templates and still need to be completed and reviewed.",
      copyright: "Armorial",
    },
    landing: {
      heroEyebrow: "European Heraldic Atelier",
      heroTitle: "A family coat of arms, rooted in your name and story.",
      heroSubtitle:
        "We translate surname etymology, heritage, and family values into a heraldically sound coat of arms — complete with a 7-section Armorial Dossier and heirloom objects.",
      surnameLabel: "Family surname",
      surnamePlaceholder: "Enter your family name (e.g. Eggermont, Miller, Dupont)",
      startButton: "Begin your crest",
      studioLink: "Open the Studio directly",
      howItWorksEyebrow: "Method",
      howItWorksTitle: "From surname origin to lasting family heirloom",
      howItWorksSubtitle:
        "Guided by classical European heraldry and the strict rule of tincture.",
      steps: [
        {
          number: "01",
          title: "Name & Heritage",
          description:
            "Enter your surname, origins, and family values. Our linguistic engine uncovers canting symbols hidden inside your name.",
        },
        {
          number: "02",
          title: "Heraldic Composition",
          description:
            "Review bespoke proposals with personal mottos, then refine shield, tinctures, charges, and ornaments in the Studio.",
        },
        {
          number: "03",
          title: "Dossier & Objects",
          description:
            "Receive your printable 7-section Armorial Dossier, A4 certificate, vector files, and museum-grade physical editions.",
        },
      ],
      examplesEyebrow: "Archive",
      examplesTitle: "Selected family compositions",
      examplesSubtitle:
        "Every coat of arms follows the classical rule of tincture — balancing clarity, restraint, and symbolic depth.",
      inspectExampleCta: "View dossier",
      openInStudioCta: "Inspect in Studio",
      objectsEyebrow: "Atelier Collection",
      objectsTitle: "Bring your family crest into the physical world",
      objectsSubtitle:
        "Every object is produced to order with your live coat of arms — from museum-framed archival prints to embroidered piqué polos and cotton stationery.",
      exploreCollectionCta: "Explore the collection",
      closingEyebrow: "Begin",
      closingTitle: "Create a mark your family can carry across generations.",
      closingSubtitle:
        "Start with your surname in under three minutes. No account required to design and inspect your dossier.",
      closingCta: "Start the interview",
      closingSecondaryCta: "Browse atelier objects",
    },
    wizard: {
      eyebrow: "Armorial Interview",
      title: "Design your family coat of arms",
      subtitle:
        "Four focused steps translate your surname, origins, and values into a historically grounded coat of arms.",
      stepPrefix: "Step",
      ofSeparator: "of",
      back: "Back",
      next: "Continue",
      skip: "Skip",
      generating: "Composing heraldic proposals…",
      aiBadge: "AI-assisted research",
      localBadge: "Heraldic archive",
      steps: {
        origin: {
          label: "Name & Origin",
          shortLabel: "Origin",
          title: "What is the story behind your name?",
          subtitle:
            "We analyze the linguistic roots of your surname alongside your family's geographic or craft heritage.",
        },
        values: {
          label: "Core Values",
          shortLabel: "Values",
          title: "Which virtues anchor your family?",
          subtitle:
            "Select up to three enduring values. They guide the heraldic tinctures and symbolic accents.",
        },
        motto: {
          label: "Family Motto",
          shortLabel: "Motto",
          title: "Choose or craft your family motto",
          subtitle:
            "Original mottos composed from your name, story, and values — never tired clichés.",
        },
        proposal: {
          label: "Proposal",
          shortLabel: "Proposal",
          title: "Your heraldic proposal",
          subtitle:
            "Crafted according to classical European heraldic rules. Compare interpretations or refine every detail in the Studio.",
        },
      },
      origin: {
        familyNameLabel: "Family name",
        familyNamePlaceholder: "e.g. Eggermont, Van den Berg, Miller",
        originPlaceLabel: "Place or region of origin (optional)",
        originPlacePlaceholder: "e.g. East Flanders, Edinburgh, Burgundy",
        foundedYearLabel: "Earliest known year or era (optional)",
        foundedYearPlaceholder: "e.g. 1784",
        craftLabel: "Craft, profession, or family tradition (optional)",
        craftPlaceholder: "e.g. Architecture, maritime trade, forestry, music",
        storyLabel: "Brief family note or motif (optional)",
        storyPlaceholder:
          "Share a landscape, landmark, or family memory that deserves a quiet place in the coat of arms…",
        etymologyHeading: "Surname Etymology",
        etymologyLoading: "Analysing surname roots…",
        etymologyExactBadge: "Archive match",
        etymologyAiBadge: "Scholarly AI analysis",
        etymologyRootBadge: "Linguistic root",
        etymologyLiteralLabel: "Literal meaning",
        etymologyMorphemesLabel: "Root elements",
        etymologySuggestedChargeLabel: "Canting charge",
        etymologySuggestedTinctureLabel: "Primary tincture",
        etymologyEmptyHint:
          "Enter your family name above to uncover its etymological roots and canting heraldry.",
      },
      values: {
        instruction: "Choose 1 to 3 values that best reflect your family character.",
        selectedLabel: "selected",
        minHint: "Select at least one value to continue.",
        maxHint: "Maximum of three values reached — deselect one to change.",
      },
      motto: {
        instruction:
          "Select one of the bespoke mottos crafted for your family, request fresh proposals, or compose your own.",
        suggestedHeading: "Tailored motto proposals",
        refreshButton: "New suggestions",
        refreshingButton: "Composing new mottos…",
        customLabel: "Or write your own family motto",
        customPlaceholder: "Enter a concise phrase (max 45 characters)",
        latinCheckboxLabel: "Render motto in classical Latin on the scroll",
        latinCheckboxHint:
          "When unchecked, your motto appears in modern phrasing with the Latin translation noted in the dossier.",
        latinPreviewLabel: "Classical Latin rendering",
        pillarsLabel: "Three-part philosophy",
        noMottoLabel: "Omit motto scroll on the shield",
        selectedBadge: "Selected",
      },
      proposal: {
        revealEyebrow: "Bespoke Heraldic Composition",
        revealTitle: "Coat of Arms of",
        revealSubtitle:
          "Synthesized from your surname etymology, heritage, and chosen virtues.",
        recommendedBadge: "Recommended composition",
        alternativesHeading: "Alternative interpretations",
        alternativesSubtitle:
          "Explore two additional heraldic compositions before opening your full dossier.",
        selectInterpretation: "Select this composition",
        selectedInterpretation: "Active composition",
        openDossierCta: "Open Armorial Dossier",
        refineInStudioCta: "Refine in Studio",
        tinctureRulePassed: "Rule of tincture verified",
        blazonLabel: "Official Blazon",
        elementsLabel: "Key Elements",
        mottoLabel: "Family Motto",
      },
    },
    studio: {
      eyebrow: "Armorial Studio",
      title: "Refine every heraldic detail",
      loadingTitle: "Opening Armorial Studio…",
      loadingSubtitle:
        "Preparing your coat of arms, tincture palette, and heraldic rule checker.",
      tabs: {
        shield: { label: "Shield & Field", shortLabel: "Shield" },
        ordinary: { label: "Ordinary", shortLabel: "Ordinary" },
        charges: { label: "Charges", shortLabel: "Charges" },
        ornaments: { label: "Ornaments", shortLabel: "Ornaments" },
        coach: { label: "Heraldic Coach", shortLabel: "Coach" },
        story: { label: "Story & Blazon", shortLabel: "Story" },
      },
      toolbar: {
        undo: "Undo",
        redo: "Redo",
        reset: "Reset",
        variation: "Harmonious variation",
        autoFix: "Auto-fix contrast",
        save: "Save",
        saved: "Saved",
        share: "Share link",
        copied: "Link copied",
        viewDossier: "View Dossier",
        orderObjects: "Atelier Objects",
        renderModeLabel: "Finish",
        renderColor: "Full Colour",
        renderInk: "Engraving",
        renderGold: "Gold Signet",
        canvasLight: "White",
        canvasDark: "Slate",
      },
      coach: {
        title: "Heraldic Coach",
        passedTitle: "Heraldically sound",
        passedDescription:
          "Your coat of arms adheres to the classical European rule of tincture and visual balance.",
        warningTitle: "Attention recommended",
        errorTitle: "Rule of tincture conflict",
        autoFixButton: "Restore valid contrast",
        tinctureRuleLabel: "Rule of tincture",
        balanceLabel: "Composition balance",
        authenticityLabel: "Classical authenticity",
        scoreLabel: "Heraldic score",
      },
      export: {
        svg: "Download SVG",
        png: "Download 4K PNG",
        dossier: "Open Armorial Dossier",
        certificate: "A4 Certificate",
        savedDesigns: "Saved compositions",
      },
    },
    result: {
      loadingTitle: "Preparing your Armorial Dossier…",
      loadingSubtitle:
        "Assembling your family coat of arms, surname etymology, symbolism, and official blazon.",
      tabs: {
        dossier: "Armorial Dossier",
        certificate: "A4 Certificate",
      },
      actions: {
        printPdf: "Print / Save PDF",
        downloadSvg: "Download SVG",
        downloadPng: "Download PNG",
        copyLink: "Share link",
        linkCopied: "Copied",
        editInStudio: "Edit in Studio",
        startNew: "New design",
        enrichWithAi: "Enrich dossier prose",
        enrichingWithAi: "Enriching prose…",
        aiEnrichedBadge: "Bespoke editorial prose",
        generateIllustration: "Generate Illustrated Edition",
        generatingIllustration: "Illustrating...",
        viewVector: "Vector Edition",
        viewIllustrated: "Illustrated Edition",
        downloadIllustration: "Download Illustration",
        renderColor: "Full Colour",
        renderInk: "Engraving",
        renderGold: "Gold Signet",
      },
      dossier: {
        headerBrand: "Armorial · Personal Armorial Dossier",
        referenceLabel: "Archive Ref.",
        sinceLabel: "since",
        coatOfArmsOf: "Coat of Arms of",
        sections: {
          opening: {
            eyebrow: "Personal Armorial Dossier",
            titlePrefix: "Coat of Arms of",
          },
          etymology: {
            eyebrow: "Etymology",
            titlePrefix: "Origin of the Surname",
            literalMeaningLabel: "Literal Meaning",
            originLabel: "Historical Context",
            morphemesLabel: "Linguistic Components",
          },
          heraldry: {
            eyebrow: "Heraldry",
            title: "The Elements of the Arms",
            subtitle:
              "Each structural layer of the achievement, ordered from shield to scroll.",
          },
          symbolism: {
            eyebrow: "Symbolism",
            title: "The Tinctures and Their Meaning",
            subtitle:
              "Classical metals and colours chosen in accordance with the rule of tincture.",
            metalBadge: "Metal",
            colourBadge: "Colour",
          },
          meaning: {
            eyebrow: "Deeper Meaning",
            title: "The Symbols and Their Significance",
            subtitle:
              "How the charges on the shield reflect your family's name, origins, and heritage.",
          },
          philosophy: {
            eyebrow: "Family Philosophy",
            title: "The Motto: Heart of the Family Philosophy",
            subtitle:
              "Three guiding principles anchored by the words beneath your shield.",
            latinNoteLabel: "Classical Latin",
            pillarsLabel: "Guiding Pillars",
          },
          blazon: {
            eyebrow: "Blazon",
            title: "Official Heraldic Description",
            subtitle:
              "The formal blazon allows any heraldic artist to redraw your arms faithfully without seeing an image.",
            technicalNote:
              "Recorded in classical heraldic terminology (dexter and sinister from the bearer's perspective).",
          },
        },
      },
      certificate: {
        eyebrow: "Armorial Certificate",
        subtitle: "Formal presentation sheet formatted for A4 archival framing",
        blazonHeading: "Heraldic Blazon",
        mottoHeading: "Family Motto",
        registrationNote:
          "Designed according to classical European heraldic principles for personal and family use.",
        issuedBy: "Issued by Armorial Atelier",
      },
      shopStrip: {
        eyebrow: "Atelier Editions",
        title: "Bring your crest to life",
        subtitle:
          "Commission museum-grade prints, embroidered heritage apparel, or letterpress stationery featuring your exact family crest.",
        viewAllCta: "Explore full collection",
        addToCartCta: "Add to cart",
        addedFeedback: "Added",
      },
    },
    shop: {
      eyebrow: "Armorial Collection",
      title: "Heirloom Objects & Editions",
      subtitle:
        "Every piece is crafted to order with your live family coat of arms — from archival framed prints and embroidered heritage textiles to 350gsm cotton stationery.",
      usingCrestPrefix: "Previewing with the arms of",
      customizeCrestLink: "Personalize with your own family crest →",
      exampleCrestNotice:
        "Showing our flagship archive crest. Design your own in minutes to preview every piece with your family arms.",
      categories: {
        all: "All Editions",
        digital: "Digital Pack",
        prints: "Framed Prints",
        apparel: "Embroidered Apparel",
        stationery: "Stationery",
      },
      product: {
        sizeLabel: "Size",
        colorLabel: "Colour",
        frameLabel: "Frame",
        finishLabel: "Finish",
        specsLabel: "Specifications",
        fulfillmentLabel: "Production",
        addToCart: "Add to cart",
        addedToCart: "Added to cart",
        madeToOrderNote: "Made to order in Europe · Ships in 5–8 business days",
        instantDownloadNote: "Instant digital delivery · High-resolution SVG, PNG & PDF",
      },
      cart: {
        title: "Your Atelier Order",
        emptyTitle: "Your cart is currently empty",
        emptySubtitle:
          "Explore our framed archival prints, embroidered heritage apparel, and cotton stationery.",
        browseCollectionCta: "Explore the collection",
        remove: "Remove",
        quantity: "Qty",
        subtotal: "Subtotal",
        shipping: "Shipping",
        shippingFree: "Complimentary",
        shippingEstimate: "Calculated at checkout",
        shippingZoneLabel: "Ship to",
        vatIncluded: "Prices include VAT.",
        personalisedNote: "Made-to-order pieces are exempt from the 14-day withdrawal right.",
        total: "Estimated total",
        emailLabel: "Email for order confirmation & digital files",
        emailPlaceholder: "name@family.org",
        checkoutCta: "Proceed to checkout",
        checkingOut: "Preparing checkout…",
        close: "Close cart",
        itemsSingular: "item",
        itemsPlural: "items",
      },
      checkout: {
        confirmationEyebrow: "Order Registered",
        confirmationTitle: "Thank you for your commission",
        confirmationSubtitle:
          "Your family crest specification has been attached to each edition below.",
        orderReferenceLabel: "Order Reference",
        fulfillmentSpecLabel: "Production Specification",
        previewModeNotice:
          "Preview checkout active (no card was charged). Configure STRIPE_SECRET_KEY in Vercel to accept live payments.",
        continueExploringCta: "Continue browsing",
        returnToDossierCta: "Return to Dossier",
        errorMessage: "Unable to initiate checkout right now. Please try again.",
      },
      result: {
        paidTitle: "Payment received",
        pendingTitle: "Confirming your payment",
        processingTitle: "Payment is being processed",
        failedTitle: "Payment was not completed",
        paidSubtitle: "Thank you. Your coat of arms is attached to this order.",
        pendingSubtitle: "This page updates itself. You will also receive an email once the payment is confirmed.",
        processingSubtitle: "Bancontact and similar methods can take a moment. We will email you as soon as the payment succeeds.",
        failedSubtitle: "Nothing was charged, or the payment was declined. Your design is still in the cart.",
        orderLabel: "Order",
        downloadSvg: "Download SVG",
        downloadPng: "Download PNG",
        openDossier: "Open dossier",
        backToShop: "Back to the collection",
        digitalReady: "Your digital Wapendossier is ready to download.",
        physicalNote: "Physical pieces are made by hand and then shipped to the address you entered.",
        refresh: "Check again",
        missingSession: "This confirmation link is missing a payment reference.",
      },
      cancelled: {
        title: "Checkout cancelled",
        subtitle: "No payment was taken. Your coat of arms is still waiting in the cart.",
        backToShop: "Return to the collection",
      },
      craftsmanship: {
        eyebrow: "Atelier Standards",
        title: "Museum-grade materials & faithful reproduction",
        shippingTitle: "Tracked EU & Worldwide Delivery",
        shippingText:
          "Physical editions are carefully packed in archival-grade protection and dispatched across Europe and internationally.",
        archivalTitle: "Archival Pigment & Cotton Paper",
        archivalText:
          "Prints and stationery are produced on acid-free Hahnemühle and 350gsm cotton stock calibrated to heraldic tinctures.",
        embroideryTitle: "High-Density Crest Embroidery",
        embroideryText:
          "Every shield is digitized for crisp stitch density on heavyweight organic cotton piqué and brushed twill.",
      },
    },
  },

  nl: {
    nav: {
      create: "Ontwerp",
      studio: "Studio",
      dossier: "Dossier",
      shop: "Collectie",
      startCta: "Ontwerp uw wapen",
      cart: "Winkelmand",
      openCart: "Open winkelmand",
      openMenu: "Open navigatiemenu",
      closeMenu: "Sluit navigatiemenu",
      languageLabel: "Taal",
      mainNavLabel: "Hoofdnavigatie",
      mobileNavLabel: "Mobiele navigatie",
    },
    footer: {
      description:
        "Europese familieheraldiek, naametymologie en op maat vervaardigde erfstukken volgens de klassieke wapenleer.",
      navLabel: "Footernavigatie",
      links: {
        create: "Ontwerp",
        studio: "Studio",
        dossier: "Dossier",
        shop: "Collectie",
        examples: "Voorbeelden",
      },
      legalNote:
        "Persoonlijke burgerlijke familiewapens zijn vrij te voeren; Armorial biedt een heraldisch ontwerp, wapendossier en tastbare edities, en vervangt geen formele registratie bij de Vlaamse Heraldische Raad (VHR) of het Centraal Bureau voor Genealogie (CBG).",
      legalNavLabel: "Juridische informatie",
      legalLinks: {
        terms: "Algemene voorwaarden",
        privacy: "Privacybeleid",
        withdrawal: "Herroeping & retour",
        imprint: "Wettelijke vermeldingen",
      },
      legalTemplateNote:
        "De juridische pagina's zijn sjablonen en moeten nog worden aangevuld en nagelezen.",
      copyright: "Armorial",
    },
    landing: {
      heroEyebrow: "Europees Heraldisch Atelier",
      heroTitle: "Een familiewapen, geworteld in uw naam en verhaal.",
      heroSubtitle:
        "Wij vertalen familienaam, herkomst en kernwaarden naar een heraldisch zuiver wapenschild — met een 7-delig Wapendossier en tijdloze erfstukken.",
      surnameLabel: "Familienaam",
      surnamePlaceholder: "Vul uw familienaam in (bijv. Eggermont, Bogaerts, Van Dijk)",
      startButton: "Start uw ontwerp",
      studioLink: "Open direct de Studio",
      howItWorksEyebrow: "Werkwijze",
      howItWorksTitle: "Van naamherkomst tot blijvend erfstuk",
      howItWorksSubtitle:
        "Opgebouwd volgens klassieke Europese heraldiek en de strikte kleurenregel.",
      steps: [
        {
          number: "01",
          title: "Naam & Herkomst",
          description:
            "Deel uw familienaam, streek en kernwaarden. Onze etymologie-analyse ontsluit sprekende symbolen in uw naam.",
        },
        {
          number: "02",
          title: "Heraldische Compositie",
          description:
            "Ontvang doordachte wapenontwerpen met persoonlijke wapenspreuken en verfijn elk detail in de Studio.",
        },
        {
          number: "03",
          title: "Dossier & Erfstukken",
          description:
            "Download uw 7-delig Wapendossier en A4-Wapenbrief, of laat uw wapen uitvoeren op poster, textiel en briefpapier.",
        },
      ],
      examplesEyebrow: "Archief",
      examplesTitle: "Geselecteerde familiecomposities",
      examplesSubtitle:
        "Elk wapen respecteert de klassieke heraldische kleurenregel — met rust, contrast en gelaagde symboliek.",
      inspectExampleCta: "Bekijk dossier",
      openInStudioCta: "Open in Studio",
      objectsEyebrow: "Ateliercollectie",
      objectsTitle: "Breng uw familiewapen tot leven",
      objectsSubtitle:
        "Elk object wordt op bestelling vervaardigd met uw eigen wapen — van ingelijste museumprints tot geborduurde polo's en katoenen briefpapier.",
      exploreCollectionCta: "Bekijk de collectie",
      closingEyebrow: "Beginnen",
      closingTitle: "Ontwerp een teken dat generaties meegaat.",
      closingSubtitle:
        "Begin met uw familienaam in minder dan drie minuten. Geen account nodig om uw wapen en dossier te verkennen.",
      closingCta: "Start de vragenlijst",
      closingSecondaryCta: "Ontdek de collectie",
    },
    wizard: {
      eyebrow: "Heraldisch Interview",
      title: "Ontwerp uw familiewapen",
      subtitle:
        "Vier gerichte stappen vertalen uw familienaam, herkomst en kernwaarden naar een historisch verantwoord ontwerp.",
      stepPrefix: "Stap",
      ofSeparator: "van",
      back: "Terug",
      next: "Volgende",
      skip: "Overslaan",
      generating: "Heraldische voorstellen worden opgesteld…",
      aiBadge: "AI-etymologie & redactie",
      localBadge: "Heraldisch archief",
      steps: {
        origin: {
          label: "Naam & Herkomst",
          shortLabel: "Herkomst",
          title: "Wat is het verhaal achter uw familienaam?",
          subtitle:
            "Wij onderzoeken de taalkundige wortels van uw naam en verbinden die met uw streek of familietraditie.",
        },
        values: {
          label: "Kernwaarden",
          shortLabel: "Waarden",
          title: "Welke waarden dragen uw familie?",
          subtitle:
            "Kies tot drie blijvende kernwaarden. Zij bepalen mede de heraldische kleuren en symbolische accenten.",
        },
        motto: {
          label: "Wapenspreuk",
          shortLabel: "Spreuk",
          title: "Kies of schrijf uw wapenspreuk",
          subtitle:
            "Persoonlijke spreuken, gecomponeerd uit uw naam, verhaal en waarden — zonder holle clichés.",
        },
        proposal: {
          label: "Voorstel",
          shortLabel: "Voorstel",
          title: "Uw heraldisch voorstel",
          subtitle:
            "Samengesteld volgens de klassieke wapenleer. Vergelijk interpretaties of verfijn elk detail in de Studio.",
        },
      },
      origin: {
        familyNameLabel: "Familienaam",
        familyNamePlaceholder: "bijv. Eggermont, Nackaerts, Van den Berg",
        originPlaceLabel: "Plaats of streek van herkomst (optioneel)",
        originPlacePlaceholder: "bijv. Oost-Vlaanderen, Kempen, Gelderland",
        foundedYearLabel: "Oudst bekende jaartal of tijdperk (optioneel)",
        foundedYearPlaceholder: "bijv. 1784",
        craftLabel: "Ambacht, beroep of familietraditie (optioneel)",
        craftPlaceholder: "bijv. Architectuur, scheepvaart, landbouw, muziek",
        storyLabel: "Kort familieverhaal of herinnering (optioneel)",
        storyPlaceholder:
          "Deel een landschap, erfgoed of herinnering die een stille plaats verdient in het wapen…",
        etymologyHeading: "Naametymologie",
        etymologyLoading: "Naamwortels worden geanalyseerd…",
        etymologyExactBadge: "Archieftreffer",
        etymologyAiBadge: "Etymologische AI-analyse",
        etymologyRootBadge: "Taalkundige wortel",
        etymologyLiteralLabel: "Letterlijke betekenis",
        etymologyMorphemesLabel: "Naamdelen",
        etymologySuggestedChargeLabel: "Sprekend wapenfiguur",
        etymologySuggestedTinctureLabel: "Hoofdtinctuur",
        etymologyEmptyHint:
          "Vul hierboven uw familienaam in om direct de taalkundige herkomst en sprekende heraldiek te zien.",
      },
      values: {
        instruction:
          "Kies 1 tot 3 kernwaarden die het karakter van uw familie het best verwoorden.",
        selectedLabel: "gekozen",
        minHint: "Kies minstens één kernwaarde om verder te gaan.",
        maxHint: "Maximaal drie waarden gekozen — klik opnieuw om te wijzigen.",
      },
      motto: {
        instruction:
          "Kies een persoonlijke spreuk op maat van uw familie, vraag nieuwe voorstellen op of schrijf er zelf een.",
        suggestedHeading: "Persoonlijke spreukvoorstellen",
        refreshButton: "Andere voorstellen",
        refreshingButton: "Nieuwe spreuken worden opgesteld…",
        customLabel: "Of schrijf uw eigen wapenspreuk",
        customPlaceholder: "Korte, krachtige zinsnede (max. 45 tekens)",
        latinCheckboxLabel: "Toon spreuk in klassiek Latijn op het lint",
        latinCheckboxHint:
          "Uitgevinkt verschijnt uw Nederlandse spreuk op het wapenlint, met de Latijnse vertaling in het dossier.",
        latinPreviewLabel: "Klassieke Latijnse weergave",
        pillarsLabel: "Drie pijlers",
        noMottoLabel: "Geen spreuklint onder het schild tonen",
        selectedBadge: "Gekozen",
      },
      proposal: {
        revealEyebrow: "Persoonlijke Heraldische Compositie",
        revealTitle: "Familiewapen",
        revealSubtitle:
          "Samengesteld uit uw naametymologie, herkomst en gekozen kernwaarden.",
        recommendedBadge: "Aanbevolen ontwerp",
        alternativesHeading: "Alternatieve interpretaties",
        alternativesSubtitle:
          "Vergelijk twee verwante wapencomposities voordat u het volledige dossier opent.",
        selectInterpretation: "Kies deze compositie",
        selectedInterpretation: "Actieve compositie",
        openDossierCta: "Open Wapendossier",
        refineInStudioCta: "Verfijn in de Studio",
        tinctureRulePassed: "Kleurenregel geverifieerd",
        blazonLabel: "Officiële Blazoenering",
        elementsLabel: "Hoofdelementen",
        mottoLabel: "Wapenspreuk",
      },
    },
    studio: {
      eyebrow: "Armorial Studio",
      title: "Verfijn elk heraldisch detail",
      loadingTitle: "Wapenstudio wordt geopend…",
      loadingSubtitle:
        "Uw familiewapen, kleurenpalet en heraldische kleurenregel worden klaargezet.",
      tabs: {
        shield: { label: "Schild & Verdeling", shortLabel: "Schild" },
        ordinary: { label: "Herautstuk", shortLabel: "Herautstuk" },
        charges: { label: "Figuren", shortLabel: "Figuren" },
        ornaments: { label: "Versierselen", shortLabel: "Versierselen" },
        coach: { label: "Heraldische Coach", shortLabel: "Coach" },
        story: { label: "Verhaal & Blazoen", shortLabel: "Verhaal" },
      },
      toolbar: {
        undo: "Ongedaan maken",
        redo: "Opnieuw",
        reset: "Herstellen",
        variation: "Harmonieuze variatie",
        autoFix: "Contrast herstellen",
        save: "Bewaar",
        saved: "Bewaard",
        share: "Deel link",
        copied: "Link gekopieerd",
        viewDossier: "Bekijk Dossier",
        orderObjects: "Atelierobjecten",
        renderModeLabel: "Uitvoering",
        renderColor: "Volkleur",
        renderInk: "Gravure",
        renderGold: "Goudzegel",
        canvasLight: "Wit",
        canvasDark: "Leisteen",
      },
      coach: {
        title: "Heraldische Coach",
        passedTitle: "Heraldisch zuiver",
        passedDescription:
          "Uw familiewapen voldoet aan de klassieke Europese kleurenregel en vormbalans.",
        warningTitle: "Aandachtspunt",
        errorTitle: "Strijdig met de kleurenregel",
        autoFixButton: "Herstel geldig contrast",
        tinctureRuleLabel: "Kleurenregel",
        balanceLabel: "Compositiebalans",
        authenticityLabel: "Klassieke authenticiteit",
        scoreLabel: "Heraldische score",
      },
      export: {
        svg: "Download SVG",
        png: "Download 4K PNG",
        dossier: "Open Wapendossier",
        certificate: "A4 Wapenbrief",
        savedDesigns: "Bewaarde ontwerpen",
      },
    },
    result: {
      loadingTitle: "Wapendossier wordt opgesteld…",
      loadingSubtitle:
        "Uw familiewapen, etymologie, symboliek en blazoenering worden klaargezet.",
      tabs: {
        dossier: "Wapendossier",
        certificate: "Wapenbrief (A4)",
      },
      actions: {
        printPdf: "Afdrukken / PDF",
        downloadSvg: "Download SVG",
        downloadPng: "Download PNG",
        copyLink: "Deel link",
        linkCopied: "Gekopieerd",
        editInStudio: "Bewerk in Studio",
        startNew: "Nieuw ontwerp",
        enrichWithAi: "Verdiep dossiertekst",
        enrichingWithAi: "Tekst wordt verdiept…",
        aiEnrichedBadge: "Redactioneel verdiept",
        generateIllustration: "Genereer geïllustreerde editie",
        generatingIllustration: "Illustreren...",
        viewVector: "Vector-editie",
        viewIllustrated: "Geïllustreerde editie",
        downloadIllustration: "Download illustratie",
        renderColor: "Volkleur",
        renderInk: "Gravure",
        renderGold: "Goudzegel",
      },
      dossier: {
        headerBrand: "Armorial · Persoonlijk Wapendossier",
        referenceLabel: "Archiefref.",
        sinceLabel: "sinds",
        coatOfArmsOf: "Familiewapen",
        sections: {
          opening: {
            eyebrow: "Persoonlijk Wapendossier",
            titlePrefix: "Familiewapen",
          },
          etymology: {
            eyebrow: "Etymologie",
            titlePrefix: "Oorsprong van de Naam",
            literalMeaningLabel: "Letterlijke betekenis",
            originLabel: "Historische duiding",
            morphemesLabel: "Taalkundige bouwstenen",
          },
          heraldry: {
            eyebrow: "Heraldiek",
            title: "De Elementen van het Wapen",
            subtitle:
              "De volledige heraldische opbouw, geordend van schild tot spreuklint.",
          },
          symbolism: {
            eyebrow: "Symboliek",
            title: "De Kleuren en Hun Betekenis",
            subtitle:
              "Klassieke metalen en kleuren, gekozen volgens de heraldische kleurenregel.",
            metalBadge: "Metaal",
            colourBadge: "Kleur",
          },
          meaning: {
            eyebrow: "Betekenis",
            title: "De Symbolen en Hun Diepere Betekenis",
            subtitle:
              "Hoe elk wapenfiguur uw familienaam, herkomst en familietraditie weerspiegelt.",
          },
          philosophy: {
            eyebrow: "Familiefilosofie",
            title: "Het Motto: Kern van de Familiefilosofie",
            subtitle:
              "Drie leidende principes samengebald in de wapenspreuk onder het schild.",
            latinNoteLabel: "Klassiek Latijn",
            pillarsLabel: "Drie pijlers",
          },
          blazon: {
            eyebrow: "Blazoen",
            title: "Heraldische Beschrijving",
            subtitle:
              "De officiële blazoenering stelt elke wapentekenaar in staat uw wapen getrouw te tekenen zonder voorbeeld.",
            technicalNote:
              "Opgesteld in klassieke heraldische vaktaal (rechts en links gezien vanuit de schilddrager).",
          },
        },
      },
      certificate: {
        eyebrow: "Wapenbrief",
        subtitle: "Formeel presentatieblad opgemaakt voor A4-inlijsting",
        blazonHeading: "Heraldische Blazoenering",
        mottoHeading: "Wapenspreuk",
        registrationNote:
          "Ontworpen volgens klassieke Europese wapenleer voor persoonlijk en familiaal gebruik.",
        issuedBy: "Uitgegeven door Armorial Atelier",
      },
      shopStrip: {
        eyebrow: "Atelieredities",
        title: "Breng uw familiewapen tot leven",
        subtitle:
          "Laat uw exacte wapen vervaardigen als ingelijste museumprint, geborduurd erfgoedtextiel of persoonlijk briefpapier.",
        viewAllCta: "Bekijk volledige collectie",
        addToCartCta: "In winkelmand",
        addedFeedback: "Toegevoegd",
      },
    },
    shop: {
      eyebrow: "Armorial Collectie",
      title: "Erfstukken & Atelieredities",
      subtitle:
        "Elk stuk wordt op bestelling vervaardigd met uw eigen familiewapen — van ingelijste museumprints en geborduurde erfgoedkleding tot 350 grams katoenen briefpapier.",
      usingCrestPrefix: "Voorbeeld met het wapen van",
      customizeCrestLink: "Personaliseer met uw eigen familiewapen →",
      exampleCrestNotice:
        "U bekijkt ons archiefwapen. Ontwerp in enkele minuten uw eigen familiewapen om elk object direct op maat te zien.",
      categories: {
        all: "Alle edities",
        digital: "Digitaal pakket",
        prints: "Ingelijste prints",
        apparel: "Geborduurd textiel",
        stationery: "Briefpapier",
      },
      product: {
        sizeLabel: "Formaat",
        colorLabel: "Kleur",
        frameLabel: "Lijst",
        finishLabel: "Uitvoering",
        specsLabel: "Specificaties",
        fulfillmentLabel: "Vervaardiging",
        addToCart: "Voeg toe aan winkelmand",
        addedToCart: "Toegevoegd aan winkelmand",
        madeToOrderNote: "Op bestelling vervaardigd in Europa · Levering in 5–8 werkdagen",
        instantDownloadNote: "Directe digitale levering · Hoge resolutie SVG, PNG & PDF",
      },
      cart: {
        title: "Uw Atelierbestelling",
        emptyTitle: "Uw winkelmand is nog leeg",
        emptySubtitle:
          "Ontdek onze ingelijste museumprints, geborduurde erfgoedkleding en katoenen briefpapier.",
        browseCollectionCta: "Bekijk de collectie",
        remove: "Verwijder",
        quantity: "Aantal",
        subtotal: "Subtotaal",
        shipping: "Verzending",
        shippingFree: "Kosteloos",
        shippingEstimate: "Berekend bij afrekenen",
        shippingZoneLabel: "Verzenden naar",
        vatIncluded: "Prijzen zijn inclusief btw.",
        personalisedNote: "Op maat gemaakte producten vallen buiten het herroepingsrecht van 14 dagen.",
        total: "Geschat totaal",
        emailLabel: "E-mailadres voor bevestiging en digitale bestanden",
        emailPlaceholder: "naam@familie.be",
        checkoutCta: "Verder naar afrekenen",
        checkingOut: "Bestelling wordt klaargezet…",
        close: "Sluit winkelmand",
        itemsSingular: "item",
        itemsPlural: "items",
      },
      checkout: {
        confirmationEyebrow: "Bestelling Geregistreerd",
        confirmationTitle: "Hartelijk dank voor uw opdracht",
        confirmationSubtitle:
          "Uw familiewapen-specificatie is aan elk van onderstaande edities gekoppeld.",
        orderReferenceLabel: "Bestelreferentie",
        fulfillmentSpecLabel: "Productiespecificatie",
        previewModeNotice:
          "Voorbeeldmodus actief (er is niets afgeschreven). Voeg STRIPE_SECRET_KEY toe in Vercel voor live betalingen.",
        continueExploringCta: "Verder kijken",
        returnToDossierCta: "Terug naar Dossier",
        errorMessage: "Afrekenen kon nu niet worden gestart. Probeer het opnieuw.",
      },
      result: {
        paidTitle: "Betaling ontvangen",
        pendingTitle: "We bevestigen uw betaling",
        processingTitle: "Betaling wordt verwerkt",
        failedTitle: "De betaling is niet gelukt",
        paidSubtitle: "Dank u. Uw familiewapen is aan deze bestelling gekoppeld.",
        pendingSubtitle: "Deze pagina vernieuwt vanzelf. U ontvangt ook een e-mail zodra de betaling vaststaat.",
        processingSubtitle: "Bancontact en gelijkaardige methoden hebben soms even tijd nodig. We mailen u zodra de betaling slaagt.",
        failedSubtitle: "Er is niets afgeschreven, of de betaling werd geweigerd. Uw ontwerp blijft in de winkelmand.",
        orderLabel: "Bestelling",
        downloadSvg: "Download SVG",
        downloadPng: "Download PNG",
        openDossier: "Open dossier",
        backToShop: "Terug naar de collectie",
        digitalReady: "Uw digitale wapendossier staat klaar om te downloaden.",
        physicalNote: "Fysieke stukken worden met de hand gemaakt en daarna naar het opgegeven adres verzonden.",
        refresh: "Opnieuw controleren",
        missingSession: "Deze bevestigingslink mist een betalingskenmerk.",
      },
      cancelled: {
        title: "Afrekenen geannuleerd",
        subtitle: "Er is niets betaald. Uw familiewapen staat nog in de winkelmand.",
        backToShop: "Terug naar de collectie",
      },
      craftsmanship: {
        eyebrow: "Atelierkwaliteit",
        title: "Museumwaardige materialen & getrouwe uitvoering",
        shippingTitle: "Verzekerde EU- & Wereldwijde Verzending",
        shippingText:
          "Fysieke edities worden zorgvuldig verpakt in zuurvrije bescherming en met track & trace verzonden.",
        archivalTitle: "Archiefpigment & Katoenpapier",
        archivalText:
          "Prints en briefpapier worden gedrukt op zuurvrij Hahnemühle- en 350 g/m² katoenpapier, gekalibreerd op heraldische kleuren.",
        embroideryTitle: "Fijnmazig Wapenborduurwerk",
        embroideryText:
          "Elk wapenschild wordt gedigitaliseerd voor haarscherpe steekdichtheid op zwaar biologisch piqué en geborsteld katoen.",
      },
    },
  },
};

export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale] ?? DICTIONARIES.nl;
}
