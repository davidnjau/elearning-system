/*
 * CENTOP ACADEMY — standalone page interactions (vanilla JS, no build step).
 *
 * Every block below replaces a React component or route from source/src. Like the
 * prototype, all state is in memory only: refreshing a page resets it, and moving
 * between standalone pages does not carry state (the React app keeps it in
 * SampleLearnerProvider for one visit).
 *
 * Pages declare themselves with <body data-page="...">. Shared helpers come first.
 */
(function () {
  "use strict";

  // Sample data extracted from src/lib/academy-data.ts, learner-data.ts,
  // academy-features.ts and course-access.ts at export time.
  var DATA = {
    courses: [
      {
        slug: "climate-smart-farming",
        title: "Climate-Smart Farming for a Changing Season",
        category: "Agriculture",
        tagline: "Build more resilient farms from the ground up.",
        instructor: "Amina Wekesa",
        format: "Self-paced",
        price: 0,
        level: "Introductory",
        language: "English",
        durationHours: 6,
      },
      {
        slug: "small-business-finance",
        title: "Small Business Finance, Step by Step",
        category: "Business skills",
        tagline: "Make confident decisions with the numbers you have.",
        instructor: "Nia Okafor",
        format: "Self-paced",
        price: 3600,
        level: "Introductory",
        language: "English",
        durationHours: 5,
      },
      {
        slug: "community-recycling",
        title: "Start a Community Recycling Initiative",
        category: "Sustainability",
        tagline: "Turn a local waste challenge into a shared opportunity.",
        instructor: "Tendai Moyo",
        format: "Hybrid",
        price: 5500,
        level: "Introductory",
        language: "English",
        durationHours: 8,
      },
      {
        slug: "water-wise-irrigation",
        title: "Water-Wise Irrigation for Small Farms",
        category: "Agriculture",
        tagline: "Use water thoughtfully, without overcomplicating your plan.",
        instructor: "Sample Nuru Kamau",
        format: "Live",
        price: 4500,
        level: "Advanced",
        language: "English",
        durationHours: 4,
      },
      {
        slug: "marketing-with-your-phone",
        title: "Market Your Business with Your Phone",
        category: "Business skills",
        tagline: "Create clear messages with the tools already in your hand.",
        instructor: "Sample Chika Mensah",
        format: "Self-paced",
        price: 2900,
        level: "Introductory",
        language: "English",
        durationHours: 3,
      },
      {
        slug: "community-composting",
        title: "The Community Composting Starter Kit",
        category: "Sustainability",
        tagline: "Turn everyday food scraps into a shared resource.",
        instructor: "Sample Zola Dlamini",
        format: "Hybrid",
        price: 0,
        level: "Introductory",
        language: "English",
        durationHours: 5,
      },
    ],
    lessonTotals: {
      "climate-smart-farming": 12,
      "small-business-finance": 9,
      "community-recycling": 12,
      "water-wise-irrigation": 9,
      "marketing-with-your-phone": 9,
      "community-composting": 9,
    },
    validCertificates: ["SAMPLE-amina-community-composting"],
    approvals: [
      {
        id: "sample-approval-john-farming",
        learnerId: "amina",
        learnerName: "John Mungai",
        courseSlug: "climate-smart-farming",
        courseTitle: "Climate-Smart Farming for a Changing Season",
        itemId: "climate-smart-farming-lesson-7",
        itemTitle: "Water-smart choices",
        requestedAt: "12 minutes ago",
        status: "pending",
      },
      {
        id: "sample-approval-david-recycling",
        learnerId: "kwame",
        learnerName: "David Njau",
        courseSlug: "community-recycling",
        courseTitle: "Start a Community Recycling Initiative",
        itemId: "community-recycling-lesson-0",
        itemTitle: "See the system",
        requestedAt: "1 hour ago",
        status: "pending",
      },
    ],
    dialog:
      '<div data-state="open" class="fixed inset-0 z-50 bg-black/80 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" style="pointer-events: auto;"></div><div role="dialog" id="radix-_r_13_" data-state="open" class="fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 sm:rounded-lg auth-dialog sm:max-w-[420px]" tabindex="-1" aria-describedby="radix-_r_15_" aria-labelledby="radix-_r_14_" style="pointer-events: auto;"><div class="flex flex-col space-y-1.5 text-center sm:text-left"><div class="auth-dialog-icon"><svg xmlns="http://www.w3.org/2000/svg" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-sprout"><path d="M14 9.536V7a4 4 0 0 1 4-4h1.5a.5.5 0 0 1 .5.5V5a4 4 0 0 1-4 4 4 4 0 0 0-4 4c0 2 1 3 1 5a5 5 0 0 1-1 3"></path><path d="M4 9a5 5 0 0 1 8 4 5 5 0 0 1-8-4"></path><path d="M5 21h14"></path></svg></div><h2 id="radix-_r_14_" class="text-lg font-semibold leading-none tracking-tight">Welcome to CENTOP ACADEMY</h2><p id="radix-_r_15_" class="text-sm text-muted-foreground">Choose a sample learner. No password, real account, or saved data.</p></div><div class="sample-login-choices"><button class="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed [&amp;_svg]:pointer-events-none [&amp;_svg]:size-4 [&amp;_svg]:shrink-0 border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground h-9 px-4 py-2 sample-login-choice"><span class="learner-avatar learner-avatar-amina"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-user-round"><circle cx="12" cy="8" r="5"></circle><path d="M20 21a8 8 0 0 0-16 0"></path></svg></span><span><strong>Continue as John Mungai</strong><small>Agriculture &amp; community resilience</small></span><svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-arrow-right"><path d="M5 12h14"></path><path d="m12 5 7 7-7 7"></path></svg></button><button class="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 disabled:cursor-not-allowed [&amp;_svg]:pointer-events-none [&amp;_svg]:size-4 [&amp;_svg]:shrink-0 border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground h-9 px-4 py-2 sample-login-choice"><span class="learner-avatar learner-avatar-kwame"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-user-round"><circle cx="12" cy="8" r="5"></circle><path d="M20 21a8 8 0 0 0-16 0"></path></svg></span><span><strong>Continue as David Njau</strong><small>Small business &amp; sustainability</small></span><svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-arrow-right"><path d="M5 12h14"></path><path d="m12 5 7 7-7 7"></path></svg></button></div><button type="button" class="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background cursor-pointer transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-x h-4 w-4"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg><span class="sr-only">Close</span></button></div>',
    detail: {
      slug: "climate-smart-farming",
      curriculum: [
        {
          title: "Start with the essentials",
          lessons: [
            { title: "The changing season", time: "8 min" },
            { title: "Climate signals on the farm", time: "11 min" },
            { title: "Your starting point", time: "14 min" },
          ],
        },
        {
          title: "Turn insight into action",
          lessons: [
            { title: "Living soils", time: "8 min" },
            { title: "Cover, compost and crop rotation", time: "11 min" },
            { title: "A soil action plan", time: "14 min" },
          ],
        },
        {
          title: "Plan your next step",
          lessons: [
            { title: "Every drop counts", time: "8 min" },
            { title: "Water-smart choices", time: "11 min" },
            { title: "Designing for your context", time: "14 min" },
          ],
        },
        {
          title: "Module 4",
          lessons: [
            { title: "Put it into practice", time: "8 min" },
            { title: "Share your farm plan", time: "11 min" },
            { title: "A next-season checklist", time: "14 min" },
          ],
        },
      ],
      faq: [
        "The sample course takes about 6 hours to complete. The timing is illustrative; learn on your own schedule.",
        "The sample course includes an illustrative certificate of completion. Complete all sample lessons to view an illustrative certificate. Public lookup checks sample records only, not real qualifications.",
        "The listed fee is sample information only. This preview does not accept payments or create real enrollments. Sample lesson progress is temporary.",
      ],
    },
  };

  var page = document.body.getAttribute("data-page");
  var $ = function (sel, root) {
    return (root || document).querySelector(sel);
  };
  var $$ = function (sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  };
  var main = $("main") || document.body;

  // ---------------------------------------------------------------------------
  // Shared: Button variants (src/components/ui/button.tsx → buttonVariants cva)
  // ---------------------------------------------------------------------------
  var VARIANTS = {
    default: "bg-primary text-primary-foreground shadow hover:bg-primary/90",
    secondary:
      "bg-secondary text-secondary-foreground shadow-sm hover:bg-secondary/80",
    outline:
      "border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground",
    ghost: "hover:bg-accent hover:text-accent-foreground",
  };
  var ALL_VARIANT_TOKENS = Object.keys(VARIANTS).reduce(function (acc, k) {
    return acc.concat(VARIANTS[k].split(" "));
  }, []);
  function setVariant(btn, variant) {
    ALL_VARIANT_TOKENS.forEach(function (t) {
      btn.classList.remove(t);
    });
    VARIANTS[variant].split(" ").forEach(function (t) {
      btn.classList.add(t);
    });
  }
  function setPressed(group, active, on, off) {
    group.forEach(function (b) {
      var isOn = b === active;
      setVariant(b, isOn ? on : off);
      b.setAttribute("aria-pressed", String(isOn));
    });
  }
  function byText(sel, text, root) {
    return (
      $$(sel, root).filter(function (el) {
        return el.textContent.indexOf(text) !== -1;
      })[0] || null
    );
  }
  var toast = function (title, description) {
    if (window.centopToast) window.centopToast(title, description);
    else window.alert(title);
  };
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function query(name) {
    var m = new RegExp("[?&]" + name + "=([^&#]*)").exec(location.search);
    return m ? decodeURIComponent(m[1]) : null;
  }

  // ---------------------------------------------------------------------------
  // Shared: Radix Accordion (src/components/ui/accordion.tsx, type="single" collapsible)
  // Used by course detail curriculum + FAQ (routes/courses.$slug.tsx, LessonAccordion).
  // ---------------------------------------------------------------------------
  function setAccordionItem(trigger, open) {
    var content = document.getElementById(
      trigger.getAttribute("aria-controls"),
    );
    var item = trigger.parentElement
      ? trigger.parentElement.parentElement
      : null;
    var state = open ? "open" : "closed";
    trigger.setAttribute("aria-expanded", String(open));
    trigger.setAttribute("data-state", state);
    if (trigger.parentElement)
      trigger.parentElement.setAttribute("data-state", state);
    if (item) item.setAttribute("data-state", state);
    if (content) {
      content.setAttribute("data-state", state);
      if (open) {
        content.removeAttribute("hidden");
        content.style.setProperty("--radix-accordion-content-height", "auto");
      } else content.setAttribute("hidden", "");
    }
  }
  // Radix unmounts closed AccordionContent, so closed items are rebuilt from DATA.detail
  // (course curriculum + FAQ answers) the first time they open.
  var lessonPlayIcon = $(".lesson-row .lesson-play")
    ? $(".lesson-row .lesson-play").outerHTML
    : "";
  var lockIcon = (function () {
    var r = $$(".lesson-row").filter(function (x) {
      return (
        x.lastElementChild && x.lastElementChild.tagName.toLowerCase() === "svg"
      );
    })[0];
    return r ? r.lastElementChild.outerHTML : "";
  })();
  var uid = 0;
  function buildContent(trigger) {
    var list = trigger.closest(".curriculum-list, .faq-list");
    if (!list || !DATA.detail) return null;
    var items = $$("button[data-radix-collection-item]", list);
    var i = items.indexOf(trigger);
    var region = document.createElement("div");
    region.id = "acc-content-" + ++uid;
    region.setAttribute("role", "region");
    region.setAttribute("aria-labelledby", trigger.id);
    region.setAttribute("data-orientation", "vertical");
    region.className =
      "overflow-hidden text-sm data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down";
    if (list.classList.contains("curriculum-list")) {
      var mod = DATA.detail.curriculum[i];
      region.innerHTML =
        '<div class="pb-4 pt-0 module-lessons">' +
        mod.lessons
          .map(function (l) {
            return (
              '<div class="lesson-row">' +
              lessonPlayIcon +
              "<span>" +
              esc(l.title) +
              '</span><span class="lesson-time">' +
              esc(l.time) +
              "</span>" +
              lockIcon +
              "</div>"
            );
          })
          .join("") +
        "</div>";
    } else {
      region.innerHTML =
        '<div class="pb-4 pt-0">' + esc(DATA.detail.faq[i]) + "</div>";
    }
    trigger.setAttribute("aria-controls", region.id);
    trigger.closest("h3").after(region);
    return region;
  }
  $$("button[data-radix-collection-item][aria-expanded]").forEach(
    function (trigger) {
      if (!trigger.closest(".curriculum-list, .faq-list")) return;
      trigger.addEventListener("click", function () {
        var open = trigger.getAttribute("aria-expanded") !== "true";
        var list = trigger.closest(".curriculum-list, .faq-list");
        if (open)
          $$('button[aria-expanded="true"]', list).forEach(function (t) {
            if (t !== trigger) setAccordionItem(t, false);
          });
        if (
          open &&
          !document.getElementById(trigger.getAttribute("aria-controls") || "")
        )
          buildContent(trigger);
        setAccordionItem(trigger, open);
      });
    },
  );

  // ---------------------------------------------------------------------------
  // Shared: Radix Tabs (src/components/ui/tabs.tsx) — used on /teach
  // ---------------------------------------------------------------------------
  $$('[role="tablist"]').forEach(function (list) {
    var tabs = $$('[role="tab"]', list);
    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        tabs.forEach(function (t) {
          var on = t === tab;
          t.setAttribute("aria-selected", String(on));
          t.setAttribute("data-state", on ? "active" : "inactive");
          var panel = document.getElementById(t.getAttribute("aria-controls"));
          if (panel) {
            panel.setAttribute("data-state", on ? "active" : "inactive");
            if (on) panel.removeAttribute("hidden");
            else panel.setAttribute("hidden", "");
          }
        });
        if (window.__onTab) window.__onTab(tab);
      });
    });
  });

  // ---------------------------------------------------------------------------
  // Shared: sample sign-in dialog (academy-ui.tsx SiteHeader <Dialog> +
  // sample-learner.tsx SampleLoginChoices). Choosing a learner goes to My learning.
  // ---------------------------------------------------------------------------
  var dialogNodes = [];
  function closeDialog() {
    dialogNodes.forEach(function (n) {
      n.remove();
    });
    dialogNodes = [];
    $$("[data-radix-focus-guard]").forEach(function (n) {
      n.remove();
    });
    $$('[data-aria-hidden="true"]').forEach(function (n) {
      n.removeAttribute("aria-hidden");
      n.removeAttribute("data-aria-hidden");
    });
    document.body.style.pointerEvents = "";
    document.removeEventListener("keydown", onEsc);
  }
  function onEsc(e) {
    if (e.key === "Escape") closeDialog();
  }
  function wireDialog() {
    var overlay = $('div[data-state="open"].fixed.inset-0');
    var dialog = $('[role="dialog"]');
    if (!dialog) return;
    dialogNodes = [overlay, dialog].filter(Boolean);
    if (overlay) overlay.addEventListener("click", closeDialog);
    var close = byText("button", "Close", dialog);
    if (close) close.addEventListener("click", closeDialog);
    $$(".sample-login-choice", dialog).forEach(function (b) {
      b.addEventListener("click", function () {
        location.href = "dashboard.html";
      });
    });
    document.addEventListener("keydown", onEsc);
  }
  function openDialog() {
    if ($('[role="dialog"]')) return;
    document.body.insertAdjacentHTML("beforeend", DATA.dialog);
    wireDialog();
    var first = $('[role="dialog"] .sample-login-choice');
    if (first) first.focus();
  }
  if (page === "sign-in-dialog") {
    document.body.style.pointerEvents = "";
    wireDialog();
  }

  // Header "Sign in" / "Sign out" (desktop + mobile menu) and "Switch sample learner"
  $$(".signin-button, .mobile-nav-action button").forEach(function (b) {
    b.addEventListener("click", function () {
      if (/Sign out/.test(b.textContent)) {
        toast("Signed out", "Sample learner cleared for this visit.");
        location.href = "index.html";
      } else openDialog();
    });
  });
  // Inline SampleLoginChoices (checkout/learn/dashboard when signed out)
  $$("main .sample-login-choice").forEach(function (b) {
    if (page === "teach") return;
    b.addEventListener("click", function () {
      location.href = "dashboard.html";
    });
  });

  // ---------------------------------------------------------------------------
  // /courses — routes/courses.index.tsx CatalogPage (search + 6 filters)
  // ---------------------------------------------------------------------------
  if (page === "courses")
    (function () {
      var grid = $(".catalog-grid");
      var cards = $$(".course-card", grid);
      var search = $('input[aria-label="Search courses"]');
      var selects = {
        category: $("#category-filter"),
        format: $("#format-filter"),
        price: $("#price-filter"),
        level: $("#level-filter"),
        language: $("#language-filter"),
        duration: $("#duration-filter"),
      };
      var defaults = {
        category: "All learning paths",
        format: "Any format",
        price: "Any price",
        level: "Any level",
        language: "Any language",
        duration: "Any duration",
      };
      var heading = $(".catalog-results-head h2");
      var count = $(".results-count");
      var filtersTitle = $(".filters-title");
      var bySlug = {};
      DATA.courses.forEach(function (c) {
        bySlug[c.slug] = c;
      });
      var empty = document.createElement("div");
      empty.className = "empty-state";
      empty.innerHTML =
        '<span class="empty-state-icon">' +
        ($(".catalog-search-wrap svg")
          ? $(".catalog-search-wrap svg").outerHTML
          : "") +
        "</span><h3>No exact matches this time.</h3><p>Try another word or open up one of your filters.</p>";
      var emptyClear = document.createElement("button");
      emptyClear.className =
        "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium cursor-pointer transition-colors h-9 px-4 py-2 " +
        VARIANTS.outline;
      emptyClear.textContent = "Clear filters";
      empty.appendChild(emptyClear);
      var clearBtn = document.createElement("button");
      clearBtn.className =
        "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md font-medium cursor-pointer transition-colors h-8 px-3 text-xs " +
        VARIANTS.ghost;
      clearBtn.textContent = "Clear ✕";

      function val(k) {
        return selects[k] ? selects[k].value : defaults[k];
      }
      function matches(c) {
        var q = (search.value || "").toLowerCase().trim();
        var dur = val("duration");
        return (
          (c.title + " " + c.category + " " + c.tagline + " " + c.instructor)
            .toLowerCase()
            .indexOf(q) !== -1 &&
          (val("category") === defaults.category ||
            c.category === val("category")) &&
          (val("format") === defaults.format || c.format === val("format")) &&
          (val("price") === defaults.price ||
            (val("price") === "Free" ? c.price === 0 : c.price > 0)) &&
          (val("level") === defaults.level || c.level === val("level")) &&
          (val("language") === defaults.language ||
            c.language === val("language")) &&
          (dur === defaults.duration ||
            (dur === "Under 4 hours"
              ? c.durationHours < 4
              : dur === "4–6 hours"
                ? c.durationHours >= 4 && c.durationHours <= 6
                : c.durationHours > 6))
        );
      }
      function apply() {
        var n = 0;
        cards.forEach(function (card) {
          var link = $("a[data-slug]", card);
          var c = link && bySlug[link.getAttribute("data-slug")];
          var show = !c || matches(c);
          card.style.display = show ? "" : "none";
          if (show) n++;
        });
        var total = cards.length;
        heading.textContent =
          n === total
            ? "A little something for everyone."
            : "Your " + (n === 1 ? "match" : "matches") + " is here.";
        count.textContent =
          n + " " + (n === 1 ? "course" : "courses") + " to explore";
        grid.style.display = n ? "" : "none";
        if (!n && !empty.parentNode) grid.parentNode.appendChild(empty);
        if (n && empty.parentNode) empty.remove();
        var has =
          search.value ||
          Object.keys(selects).some(function (k) {
            return selects[k] && selects[k].value !== defaults[k];
          });
        if (has && !clearBtn.parentNode) filtersTitle.appendChild(clearBtn);
        if (!has && clearBtn.parentNode) clearBtn.remove();
      }
      function clear() {
        search.value = "";
        Object.keys(selects).forEach(function (k) {
          if (selects[k]) selects[k].value = defaults[k];
        });
        apply();
      }
      search.addEventListener("input", apply);
      Object.keys(selects).forEach(function (k) {
        if (selects[k]) selects[k].addEventListener("change", apply);
      });
      clearBtn.addEventListener("click", clear);
      emptyClear.addEventListener("click", clear);
    })();

  // ---------------------------------------------------------------------------
  // /checkout/:slug — routes/checkout.$slug.tsx (payment method toggle + outcomes)
  // ---------------------------------------------------------------------------
  if (page === "checkout" || page === "checkout-failed")
    (function () {
      var group = $$(
        '[role="group"][aria-label="Sample payment method"] button',
      );
      group.forEach(function (b) {
        b.addEventListener("click", function () {
          setPressed(group, b, "secondary", "outline");
        });
      });
      var pay = byText("main button", "Simulate payment");
      var fail = byText("main button", "Simulate failure");
      var cancel = byText("main button", "Cancel checkout");
      if (pay)
        pay.addEventListener("click", function () {
          location.href = "checkout-success.html";
        });
      if (fail)
        fail.addEventListener("click", function () {
          location.href = "checkout-failed.html";
        });
      if (cancel)
        cancel.addEventListener("click", function () {
          location.href = "checkout-failed.html?status=cancelled";
        });
      // Cancelled uses the same outcome block as failed, with different wording.
      if (page === "checkout-failed" && query("status") === "cancelled") {
        var strong = $(".checkout-outcome strong");
        if (strong) strong.textContent = "Sample payment cancelled";
      }
    })();

  // ---------------------------------------------------------------------------
  // /learn/:slug — routes/learn.$slug.tsx CoursePlayer
  // (lesson outline, previous/next, complete, progress bar, field-note autosize)
  // ---------------------------------------------------------------------------
  if (page === "learn" || page === "learn-complete")
    (function () {
      var choices = $$(".lesson-sidebar .lesson-choice");
      var total = choices.length;
      var headingCopy = $(".feature-heading p");
      var pct = $(".lesson-sidebar .feature-note");
      var bar = $('.lesson-sidebar [role="progressbar"] > div');
      var title = $(".lesson-reading h2");
      var lessonsHtml = choices.map(function (b) {
        return b.textContent.trim();
      });
      var completed =
        page === "learn-complete"
          ? total
          : (function () {
              var m = /(\d+) of (\d+) lessons complete/.exec(
                headingCopy ? headingCopy.textContent : "",
              );
              return m ? +m[1] : 0;
            })();
      var index = Math.min(completed, total - 1);
      var circleIcon =
        choices[choices.length - 1] &&
        choices[choices.length - 1].querySelector("svg")
          ? choices[choices.length - 1].querySelector("svg").outerHTML
          : "";
      var checkIcon =
        '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-check" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><path d="m9 12 2 2 4-4"></path></svg>';
      var actions = $$(".lesson-reading > .feature-actions")[0];
      var prev = actions ? actions.querySelectorAll("button")[0] : null;
      var next = actions ? actions.querySelectorAll("button")[1] : null;
      var nextLabel = next ? next.innerHTML.replace(/^[^<]*/, "") : "";
      var note = $('textarea[aria-label="Lesson field note"]');
      var notes = {};

      function render() {
        var percent = Math.round((completed / total) * 100);
        if (headingCopy)
          headingCopy.textContent = headingCopy.textContent.replace(
            /\d+ of \d+ lessons complete/,
            completed + " of " + total + " lessons complete",
          );
        if (pct) pct.textContent = percent + "% complete";
        if (bar) bar.style.transform = "translateX(-" + (100 - percent) + "%)";
        choices.forEach(function (b, i) {
          setVariant(b, i === index ? "secondary" : "ghost");
          b.setAttribute("aria-pressed", String(i === index));
          var icon = i < completed ? checkIcon : circleIcon;
          b.innerHTML = icon + " " + esc(lessonsHtml[i]);
        });
        if (title) title.textContent = lessonsHtml[index];
        var done = index < completed;
        if (prev) prev.disabled = index === 0;
        if (next) {
          next.disabled = !done && index !== completed;
          next.innerHTML =
            (done ? "Next lesson" : "Complete lesson") + nextLabel;
        }
        if (note) {
          note.value = notes[index] || "";
          autosize();
        }
      }
      function autosize() {
        if (!note) return;
        note.style.height = "auto";
        note.style.height = note.scrollHeight + "px";
      }
      choices.forEach(function (b, i) {
        b.addEventListener("click", function () {
          index = i;
          render();
        });
      });
      if (prev)
        prev.addEventListener("click", function () {
          if (index > 0) {
            index--;
            render();
          }
        });
      if (next)
        next.addEventListener("click", function () {
          if (index >= completed && completed < total) {
            completed++;
            if (completed === total) {
              location.href = "learn-complete.html";
              return;
            }
          }
          if (index < total - 1) index++;
          render();
        });
      if (note)
        note.addEventListener("input", function () {
          notes[index] = note.value;
          autosize();
        });
      render();
    })();

  // ---------------------------------------------------------------------------
  // /dashboard — routes/dashboard.tsx LearnerDashboard (All / In progress / Completed + goals)
  // ---------------------------------------------------------------------------
  if (page === "dashboard")
    (function () {
      var tabs = $$(".dashboard-tabs button");
      var courses = $$(".dashboard-course");
      var list = $(".dashboard-course-list");
      var empty = document.createElement("div");
      empty.className = "dashboard-empty";
      empty.innerHTML =
        "<h3>No completed courses yet.</h3><p>Every lesson is a step closer.</p>";
      function percentOf(c) {
        var m = /(\d+)% complete/.exec(c.textContent);
        return m ? +m[1] : 0;
      }
      tabs.forEach(function (tab) {
        tab.addEventListener("click", function () {
          setPressed(tabs, tab, "secondary", "ghost");
          var mode = tab.textContent.trim();
          var n = 0;
          courses.forEach(function (c) {
            var p = percentOf(c);
            var show =
              mode === "All" || (mode === "Completed" ? p === 100 : p < 100);
            c.style.display = show ? "" : "none";
            if (show) n++;
          });
          if (!n) list.after(empty);
          else empty.remove();
        });
      });
      // Goals checkboxes (src/components/ui/checkbox.tsx + toggleLearningGoal)
      var checkedIndicator =
        ($('.dashboard-goal button[aria-checked="true"]') || {}).innerHTML ||
        "";
      var summary = $(".dashboard-goals > p");
      var goals = $$(".dashboard-goal button[role='checkbox']");
      function updateCount() {
        var done = goals.filter(function (b) {
          return b.getAttribute("aria-checked") === "true";
        }).length;
        if (summary)
          summary.textContent =
            done + " of " + goals.length + " goals complete";
      }
      goals.forEach(function (b) {
        b.addEventListener("click", function () {
          var on = b.getAttribute("aria-checked") !== "true";
          b.setAttribute("aria-checked", String(on));
          b.setAttribute("data-state", on ? "checked" : "unchecked");
          b.innerHTML = on ? checkedIndicator : "";
          b.closest(".dashboard-goal").classList.toggle("is-complete", on);
          updateCount();
        });
      });
      var sw = byText("main button", "Switch sample learner");
      if (sw) sw.addEventListener("click", openDialog);
    })();

  // ---------------------------------------------------------------------------
  // /verify and /verify/:id — routes/verify.tsx + routes/verify_.$id.tsx
  // ---------------------------------------------------------------------------
  $$("form.verify-form").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var id = $("input", form).value.trim();
      if (!id) return;
      var known = DATA.validCertificates.indexOf(id) !== -1;
      location.href = known
        ? "verify-result.html?id=" + encodeURIComponent(id)
        : "verify-not-found.html?id=" + encodeURIComponent(id);
    });
  });
  if (page === "verify-result")
    (function () {
      var print = byText("main button", "Print / save PDF");
      var copy = byText("main button", "Copy verification link");
      if (print)
        print.addEventListener("click", function () {
          window.print();
        });
      if (copy)
        copy.addEventListener("click", function () {
          var url =
            location.href.split("?")[0] +
            "?id=" +
            encodeURIComponent(query("id") || DATA.validCertificates[0]);
          var done = function () {
            toast("Verification link copied", url);
          };
          if (navigator.clipboard)
            navigator.clipboard.writeText(url).then(done, done);
          else done();
        });
    })();

  // ---------------------------------------------------------------------------
  // /community — routes/community.tsx (topic filter, search, replies, new post form)
  // ---------------------------------------------------------------------------
  if (page === "community")
    (function () {
      var topicBtns = $$(".academy-feature > .feature-actions button");
      var search = $('input[aria-label="Search discussions"]');
      var section = $('section[aria-label="Discussions"]');
      var topic = "All topics";
      var noMatch = document.createElement("p");
      noMatch.className = "feature-note";
      noMatch.textContent = "No conversations match your search.";
      var replyBtnClass = $(".discussion button")
        ? $(".discussion button").className
        : "";
      var msgIcon = $(".discussion button svg")
        ? $(".discussion button svg").outerHTML
        : "";
      var inputClass = search
        ? search.className.replace(/max-w-lg|mb-5/g, "").trim()
        : "";

      function filter() {
        var q = (search.value || "").toLowerCase();
        var n = 0;
        $$(".discussion", section).forEach(function (a) {
          var cat = $(".discussion-meta", a).textContent.split(" · ")[0];
          var text = (
            $("h2", a).textContent +
            " " +
            $("p", a).textContent
          ).toLowerCase();
          var show =
            (topic === "All topics" || cat === topic) && text.indexOf(q) !== -1;
          a.style.display = show ? "" : "none";
          if (show) n++;
        });
        if (!n) section.appendChild(noMatch);
        else noMatch.remove();
      }
      topicBtns.forEach(function (b) {
        b.addEventListener("click", function () {
          topic = b.textContent.trim();
          setPressed(topicBtns, b, "secondary", "ghost");
          filter();
        });
      });
      if (search) search.addEventListener("input", filter);

      function status(text) {
        toast(text);
      }
      function wireReply(article) {
        var btn = $$("button", article).filter(function (b) {
          return /replies · Reply/.test(b.textContent);
        })[0];
        if (!btn) return;
        btn.addEventListener("click", function () {
          var open = $(".reply-form", article);
          if (open) {
            open.remove();
            return;
          }
          $$(".reply-form", section).forEach(function (f) {
            f.remove();
          });
          var form = document.createElement("form");
          form.className = "reply-form";
          form.innerHTML =
            '<input class="' +
            inputClass +
            '" aria-label="Your reply" required placeholder="Add a sample reply"><button type="submit" aria-label="Send reply" class="inline-flex items-center justify-center gap-2 rounded-md cursor-pointer h-9 w-9 ' +
            VARIANTS.default +
            '">➤</button>';
          form.addEventListener("submit", function (e) {
            e.preventDefault();
            var v = $("input", form).value.trim();
            if (!v) return;
            var r = document.createElement("div");
            r.className = "reply";
            r.innerHTML =
              "<strong>Sample John Mungai</strong><p>" + esc(v) + "</p>";
            btn.before(r);
            var count = $$(".reply", article).length;
            btn.innerHTML = msgIcon + " " + count + " replies · Reply";
            form.remove();
            status("Sample reply added. It isn't saved.");
          });
          btn.after(form);
          $("input", form).focus();
        });
      }
      $$(".discussion", section).forEach(wireReply);

      var compose = $(".community-compose form");
      if (compose)
        compose.addEventListener("submit", function (e) {
          e.preventDefault();
          var cat = $("#discussion-category", compose).value;
          var t = $("#discussion-title", compose).value.trim();
          var body = $("#discussion-body", compose)
            ? $("#discussion-body", compose).value.trim()
            : $("textarea", compose).value.trim();
          if (!t || !body) return;
          var a = document.createElement("article");
          a.className = "discussion";
          a.innerHTML =
            '<span class="discussion-meta">' +
            esc(cat) +
            " · Sample John Mungai</span><h2>" +
            esc(t) +
            "</h2><p>" +
            esc(body) +
            '</p><button class="' +
            replyBtnClass +
            '">' +
            msgIcon +
            " 0 replies · Reply</button>";
          section.prepend(a);
          wireReply(a);
          compose.reset();
          topic = "All topics";
          setPressed(topicBtns, topicBtns[0], "secondary", "ghost");
          if (search) search.value = "";
          filter();
          status("Sample conversation added. It isn't saved.");
        });
    })();

  // ---------------------------------------------------------------------------
  // /teach — routes/teach.tsx InstructorStudio + components/course-builder.tsx
  // + components/approval-requests.tsx
  // ---------------------------------------------------------------------------
  if (page === "teach")
    (function () {
      var shell = $(".builder-shell");
      var titleInput = $(".builder-course-fields input");
      var save = byText(".builder-shell button", "Save draft course");
      var modulesWrap = $(".builder-modules");
      var draftsPanel = $('[role="tabpanel"][id$="content-drafts"]');
      var draftList = draftsPanel
        ? $(".dashboard-goal-list", draftsPanel)
        : null;
      var draftHeading = draftsPanel ? $("h2", draftsPanel) : null;
      var moduleTemplate = $(".builder-module")
        ? $(".builder-module").cloneNode(true)
        : null;
      var lessonTemplate = $(".builder-lesson")
        ? $(".builder-lesson").cloneNode(true)
        : null;
      var draftTemplate =
        draftList && $(".dashboard-goal", draftList)
          ? $(".dashboard-goal", draftList).cloneNode(true)
          : null;

      function renumber() {
        var mods = $$(".builder-module", modulesWrap);
        mods.forEach(function (m, mi) {
          var mn = mi + 1;
          m.setAttribute("aria-label", "Module " + mn);
          var eyebrow = $(".builder-module-topline .eyebrow", m);
          if (eyebrow) eyebrow.textContent = "Module " + mn;
          $$("[aria-label]", m).forEach(function (el) {
            if (el.closest(".builder-lesson")) return;
            el.setAttribute(
              "aria-label",
              el
                .getAttribute("aria-label")
                .replace(/Module \d+/, "Module " + mn),
            );
          });
          var mc = $$(
            ".builder-module-topline .builder-item-controls button",
            m,
          );
          if (mc[0]) mc[0].disabled = mi === 0;
          if (mc[1]) mc[1].disabled = mi === mods.length - 1;
          var lessons = $$(".builder-lesson", m);
          lessons.forEach(function (l, li) {
            var ln = li + 1;
            var head = $(".builder-lesson-heading > span", l);
            if (head) head.textContent = "Lesson " + ln;
            $$("[aria-label]", l).forEach(function (el) {
              el.setAttribute(
                "aria-label",
                el
                  .getAttribute("aria-label")
                  .replace(
                    /Module \d+ lesson \d+/,
                    "Module " + mn + " lesson " + ln,
                  )
                  .replace(/Lesson \d+/, "Lesson " + ln),
              );
            });
            var lc = $$(".builder-item-controls button", l);
            if (lc[0]) lc[0].disabled = li === 0;
            if (lc[1]) lc[1].disabled = li === lessons.length - 1;
          });
        });
      }
      function freshLesson() {
        var l = lessonTemplate.cloneNode(true);
        $$("input", l).forEach(function (i) {
          i.value = i.type === "number" ? "10" : "Lesson 1";
        });
        $$("select", l).forEach(function (s) {
          s.selectedIndex = 0;
        });
        $$(".builder-rule-summary", l).forEach(function (n) {
          n.remove();
        });
        return l;
      }
      function freshModule(n) {
        var m = moduleTemplate.cloneNode(true);
        var list = $(".builder-lesson-list", m);
        list.innerHTML = "";
        list.appendChild(freshLesson());
        var t = $("input", m);
        if (t) t.value = "Module " + n;
        var s = $("textarea", m);
        if (s) s.value = "";
        $$(".builder-rule-summary", m).forEach(function (x) {
          if (!x.closest(".builder-lesson")) x.remove();
        });
        return m;
      }
      function move(el, dir) {
        if (dir < 0 && el.previousElementSibling)
          el.parentNode.insertBefore(el, el.previousElementSibling);
        if (dir > 0 && el.nextElementSibling)
          el.parentNode.insertBefore(el.nextElementSibling, el);
      }
      // One delegated handler for every builder control (module + lesson rows)
      shell.addEventListener("click", function (e) {
        var b = e.target.closest("button");
        if (!b || b.disabled) return;
        var label = b.getAttribute("aria-label") || "";
        var lesson = b.closest(".builder-lesson");
        var target =
          lesson && b.closest(".builder-lesson-heading")
            ? lesson
            : b.closest(".builder-module");
        if (/^Move .* up$/.test(label)) move(target, -1);
        else if (/^Move .* down$/.test(label)) move(target, 1);
        else if (/^Duplicate /.test(label))
          target.after(target.cloneNode(true));
        else if (/^Remove /.test(label)) {
          if (
            window.confirm(
              label.replace("Remove ", "Remove ") +
                "? This can't be undone in the sample.",
            )
          )
            target.remove();
        } else if (/^Unlock rule for /.test(label))
          toast(
            "Unlock rules",
            "The unlock-rule panel (previous step, quiz score, instructor approval) is implemented in src/components/course-builder.tsx.",
          );
        else if (b.textContent.trim() === "Add lesson")
          $(".builder-lesson-list", b.closest(".builder-module")).appendChild(
            freshLesson(),
          );
        else if (b.textContent.trim() === "Add module")
          modulesWrap.appendChild(
            freshModule($$(".builder-module", modulesWrap).length + 1),
          );
        else return;
        renumber();
      });
      function syncSave() {
        if (save) save.disabled = !titleInput.value.trim();
      }
      if (titleInput) titleInput.addEventListener("input", syncSave);
      syncSave();
      function draftCount() {
        var n = $$(".dashboard-goal", draftList).length;
        if (draftHeading)
          draftHeading.textContent =
            n + " course" + (n === 1 ? "" : "s") + " added.";
      }
      function wireDiscard(row) {
        var d = $$("button", row).filter(function (b) {
          return /^Discard /.test(b.getAttribute("aria-label") || "");
        })[0];
        if (d)
          d.addEventListener("click", function () {
            row.remove();
            draftCount();
          });
      }
      if (draftList) $$(".dashboard-goal", draftList).forEach(wireDiscard);
      if (save)
        save.addEventListener("click", function () {
          var title = titleInput.value.trim();
          if (!title || !draftTemplate) return;
          var selects = $$(".builder-course-meta select", shell);
          var price = $('.builder-course-meta input[type="number"]', shell);
          var mods = $$(".builder-module", modulesWrap);
          var lessons = $$(".builder-lesson", modulesWrap).length;
          var row = draftTemplate.cloneNode(true);
          $("label", row).textContent = title;
          $("small", row).textContent =
            (selects[0] ? selects[0].value : "Agriculture") +
            " · " +
            (selects[1] ? selects[1].value : "Self-paced") +
            " · " +
            (price && +price.value
              ? "KSh " + (+price.value).toLocaleString()
              : "Free");
          var due = $(".dashboard-goal-due", row);
          if (due)
            due.textContent =
              mods.length +
              " module" +
              (mods.length === 1 ? "" : "s") +
              " · " +
              lessons +
              " lesson" +
              (lessons === 1 ? "" : "s");
          var discard = $$("button", row).filter(function (b) {
            return /^Discard /.test(b.getAttribute("aria-label") || "");
          })[0];
          if (discard) discard.setAttribute("aria-label", "Discard " + title);
          draftList.prepend(row);
          wireDiscard(row);
          draftCount();
          // createEmptyCourse(): reset to one module with one lesson
          titleInput.value = "";
          modulesWrap.innerHTML = "";
          modulesWrap.appendChild(freshModule(1));
          renumber();
          syncSave();
          toast(
            "Sample draft saved",
            "Drafts disappear when you switch instructor or refresh.",
          );
        });

      // Approvals tab (inactive Radix panels are rendered empty, so the list is built here)
      var approvals = DATA.approvals.map(function (a) {
        return Object.assign({}, a);
      });
      var countBadge = $(".approval-count");
      window.__onTab = function (tab) {
        if (!/Approvals/.test(tab.textContent)) return;
        var panel = document.getElementById(tab.getAttribute("aria-controls"));
        if (panel && !panel.getAttribute("data-built")) {
          panel.setAttribute("data-built", "1");
          renderApprovals(panel);
        }
      };
      function renderApprovals(panel) {
        var btn =
          "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md font-medium cursor-pointer transition-colors h-8 px-3 text-xs ";
        panel.innerHTML =
          '<div class="approval-panel"><p>Sample learner requests share the same temporary state as the course player.</p><div class="approval-list">' +
          approvals
            .map(function (r) {
              return (
                '<article class="approval-request" data-id="' +
                r.id +
                '"><div class="approval-request-heading"><strong>' +
                esc(r.learnerName) +
                '</strong><span class="approval-status approval-status-' +
                r.status +
                '">' +
                r.status +
                "</span></div>" +
                "<dl><div><dt>Course</dt><dd>" +
                esc(r.courseTitle) +
                "</dd></div><div><dt>Locked item</dt><dd>" +
                esc(r.itemTitle) +
                "</dd></div></dl>" +
                "<small>" +
                esc(r.requestedAt) +
                "</small>" +
                (r.note
                  ? '<p class="approval-note">Rejection note: ' +
                    esc(r.note) +
                    "</p>"
                  : "") +
                (r.status === "pending"
                  ? '<div class="approval-actions"><button class="' +
                    btn +
                    VARIANTS.default +
                    '" data-act="approved">✓ Approve</button><button class="' +
                    btn +
                    VARIANTS.outline +
                    '" data-act="rejected">✕ Reject</button></div>'
                  : "") +
                "</article>"
              );
            })
            .join("") +
          '</div><a class="' +
          btn +
          VARIANTS.outline +
          '" href="learn.html">Open learner view →</a></div>';
        $$("[data-act]", panel).forEach(function (b) {
          b.addEventListener("click", function () {
            var id = b.closest(".approval-request").getAttribute("data-id");
            var r = approvals.filter(function (x) {
              return x.id === id;
            })[0];
            if (b.getAttribute("data-act") === "rejected") {
              var note = window.prompt(
                "Reject approval request — optional note for " +
                  r.learnerName +
                  ":",
                "",
              );
              if (note === null) return;
              if (note.trim()) r.note = note.trim();
            }
            r.status = b.getAttribute("data-act");
            var pending = approvals.filter(function (x) {
              return x.status === "pending";
            }).length;
            if (countBadge) {
              if (pending) {
                countBadge.textContent = pending;
                countBadge.setAttribute("aria-label", pending + " pending");
              } else countBadge.remove();
            }
            renderApprovals(panel);
          });
        });
      }
      var switcher = byText("main button", "Switch sample instructor");
      if (switcher)
        switcher.addEventListener("click", function () {
          toast(
            "Switch sample instructor",
            "In the app this returns to the instructor picker and clears drafts.",
          );
        });
    })();
})();
