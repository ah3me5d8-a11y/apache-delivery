/*
 * Apache — Centralized pricing & zone configuration
 * -----------------------------------------------------
 * ALL pricing lives here. Never hard-code prices in markup or logic.
 * `null` means "not provided / not confirmed" — the UI must show
 * "يتم التأكيد عند التواصل" instead of inventing a number.
 *
 * Areas that share a market share a PRICING object (Object.assign below),
 * so both areas always display identical pricing:
 *   - Nasr City & Heliopolis
 *   - New Cairo, Rehab & Mivida
 *   - Sheikh Zayed & Dream (welcome bonus differs per area, see below)
 *   - Maadi & Dokki  (same rates always — fill PRICING.maadiDokki once
 *                     when the rates are provided and both update)
 *
 * Shifts: every area offers 5h / 9h / 12h EXCEPT Dokki (5h only).
 * Maadi & Dokki hourly pay is 27 EGP/hour (weekly amounts derived);
 * for every other area the 5h hourly cells render as
 * "يتم التأكيد عند التواصل" (rate not provided yet).
 */
window.RiderFlowData = (function () {
  "use strict";

  var MISSING = "يتم التأكيد عند التواصل";

  // Average daily orders per shift (ESTIMATES — not guaranteed orders).
  var SHIFT_AVG_ORDERS = { 5: 10, 9: 15, 12: 20 };

  /* ---- Shared pricing configurations (single source per group) ---- */
  var PRICING = {
    mokattam: {
      firstOrder: 20,         // first successful order (first 3 km)
      addKm: 2,               // additional kilometer
      droppedAddKm: 1,        // dropped-order additional kilometer
      weeklyBonusTiers: [
        { orders: 80, perOrder: 3 },
        { orders: 100, perOrder: 6 }
      ],
      hourly: { 12: { 7: 2352, 6: 2016 }, 9: { 7: 1764, 6: 1512 } }
    },
    nasrHeliopolis: {
      firstOrder: 20,
      addKm: 2,
      droppedAddKm: 1,
      weeklyBonusTiers: [
        { orders: 100, perOrder: 3 },
        { orders: 120, perOrder: 6 }
      ],
      hourly: { 12: { 7: 2352, 6: 2016 }, 9: { 7: 1764, 6: 1512 } }
    },
    october: {
      firstOrder: 23,
      addKm: 2,
      droppedAddKm: null,     // not provided — do not invent
      weeklyBonusTiers: [
        { orders: 90, perOrder: 3 },
        { orders: 110, perOrder: 6 }
      ],
      hourly: { 12: { 7: 2436, 6: 2088 }, 9: { 7: 1827, 6: 1566 } }
    },
    newCairoGroup: {
      firstOrder: 25,
      addKm: 2,
      droppedAddKm: null,     // not provided — do not invent
      weeklyBonusTiers: [
        { orders: 110, perOrder: 3 },
        { orders: 130, perOrder: 6 }
      ],
      hourly: { 12: { 7: 2688, 6: 2304 }, 9: { 7: 2016, 6: 1728 } }
    },
    zayedDream: {
      firstOrder: 25,
      addKm: 2,
      droppedAddKm: 1,
      weeklyBonusTiers: [
        { orders: 90, perOrder: 3 },
        { orders: 110, perOrder: 6 }
      ],
      hourly: { 12: { 7: 2688, 6: 2304 }, 9: { 7: 2016, 6: 1728 } }
    },
    // Maadi & Dokki ALWAYS share this exact configuration.
    // Confirmed: first order 18 EGP, additional km 2 EGP, hourly pay 27 EGP/hour.
    // Still not provided (keep null = "يتم التأكيد عند التواصل"): dropped-km
    // addon, weekly bonus tiers.
    maadiDokki: {
      firstOrder: 18,
      addKm: 2,
      droppedAddKm: null,
      weeklyBonusTiers: null,
      // Hourly pay: 27 EGP/hour → weekly = 27 × shift hours × days.
      // (Dokki shows only the 5h row since it offers only the 5h shift.)
      hourly: { 5: { 7: 945, 6: 810 }, 9: { 7: 1701, 6: 1458 }, 12: { 7: 2268, 6: 1944 } }
    }
  };

  var ALL_SHIFTS = [5, 9, 12];

  function area(pricing, fields) {
    return Object.assign({}, PRICING[pricing], fields);
  }

  var ZONES = [
    area("mokattam", {
      id: "mokattam", code: "A", nameAr: "المقطم", nameEn: "Mokattam",
      areas: ["المقطم"], welcomeBonus: 2000, shifts: ALL_SHIFTS
    }),
    area("maadiDokki", {
      id: "maadi", code: "B", nameAr: "المعادي", nameEn: "Maadi",
      areas: ["المعادي"], welcomeBonus: null, shifts: ALL_SHIFTS
    }),
    area("nasrHeliopolis", {
      id: "nasr-city", code: "C", nameAr: "مدينة نصر", nameEn: "Nasr City",
      areas: ["مدينة نصر"], welcomeBonus: 2000, shifts: ALL_SHIFTS
    }),
    area("nasrHeliopolis", {
      id: "heliopolis", code: "D", nameAr: "مصر الجديدة", nameEn: "Heliopolis",
      areas: ["مصر الجديدة"], welcomeBonus: 2000, shifts: ALL_SHIFTS
    }),
    area("october", {
      id: "october", code: "E", nameAr: "أكتوبر", nameEn: "October",
      areas: ["أكتوبر"], welcomeBonus: 3000, shifts: ALL_SHIFTS
    }),
    area("newCairoGroup", {
      id: "new-cairo", code: "F", nameAr: "التجمع", nameEn: "New Cairo",
      areas: ["التجمع"], welcomeBonus: 3000, shifts: ALL_SHIFTS
    }),
    area("newCairoGroup", {
      id: "rehab", code: "G", nameAr: "الرحاب", nameEn: "Rehab",
      areas: ["الرحاب"], welcomeBonus: 3000, shifts: ALL_SHIFTS
    }),
    area("newCairoGroup", {
      id: "mivida", code: "H", nameAr: "ميفيدا", nameEn: "Mivida",
      areas: ["ميفيدا"], welcomeBonus: 3000, shifts: ALL_SHIFTS
    }),
    area("zayedDream", {
      id: "sheikh-zayed", code: "I", nameAr: "الشيخ زايد", nameEn: "Sheikh Zayed",
      areas: ["الشيخ زايد"], welcomeBonus: 2000, shifts: ALL_SHIFTS
    }),
    area("zayedDream", {
      id: "dream", code: "J", nameAr: "دريم", nameEn: "Dream",
      areas: ["دريم"], welcomeBonus: 3000, shifts: ALL_SHIFTS
    }),
    area("maadiDokki", {
      id: "dokki", code: "K", nameAr: "الدقي", nameEn: "Dokki",
      areas: ["الدقي"], welcomeBonus: null, shifts: [5]  // 5-hour shift only
    })
  ];

  function zoneById(id) {
    for (var i = 0; i < ZONES.length; i++) if (ZONES[i].id === id) return ZONES[i];
    return ZONES[0];
  }

  // "2,352 جنيه" — or the not-confirmed label when value is null/undefined.
  function fmtEGP(n) {
    if (n === null || n === undefined) return MISSING;
    return Number(n).toLocaleString("en-US") + " جنيه";
  }

  function hourlyWeekly(zone, shiftHours, days) {
    if (!zone || !zone.hourly) return null;
    var byShift = zone.hourly[shiftHours];
    if (!byShift) return null;
    var v = byShift[days];
    return v === undefined ? null : v;
  }

  // Highest weekly-bonus tier reached by a weekly order count (or null).
  function bonusTierFor(zone, weeklyOrders) {
    if (!zone || !zone.weeklyBonusTiers) return null;
    var reached = null;
    zone.weeklyBonusTiers.forEach(function (t) {
      if (weeklyOrders >= t.orders) reached = t;
    });
    return reached;
  }

  /*
   * Earnings estimate for a zone/shift/days combination.
   * Rules:
   *  - Base order earnings use the confirmed first-order price (first 3 km).
   *    Longer trips change the real total — it stays an estimate.
   *  - Hourly pay and order-based pay are DIFFERENT systems: never summed here.
   *  - Monthly figures are shown only when the underlying weekly rules exist.
   *  - Weekly bonus = reached tier's per-order amount × weekly orders.
   */
  function calculate(zone, shiftHours, days) {
    var dailyOrders = SHIFT_AVG_ORDERS[shiftHours] || null;
    var weeklyOrders = dailyOrders !== null ? dailyOrders * days : null;

    var baseWeekly = (zone.firstOrder !== null && weeklyOrders !== null)
      ? zone.firstOrder * weeklyOrders : null;

    var tier = (weeklyOrders !== null) ? bonusTierFor(zone, weeklyOrders) : null;
    var bonusWeekly = tier ? tier.perOrder * weeklyOrders : (zone.weeklyBonusTiers ? 0 : null);

    var hourly = hourlyWeekly(zone, shiftHours, days);

    var monthlyOrders = (baseWeekly !== null)
      ? (baseWeekly + (bonusWeekly || 0)) * 4 : null;
    var monthlyHourly = hourly !== null ? hourly * 4 : null;

    return {
      dailyOrders: dailyOrders,
      weeklyOrders: weeklyOrders,
      baseWeekly: baseWeekly,
      bonusTier: tier,
      bonusWeekly: bonusWeekly,
      hourlyWeekly: hourly,
      monthlyOrders: monthlyOrders,   // order-system only — never added to hourly
      monthlyHourly: monthlyHourly,   // hourly-system only
      welcomeBonus: zone.welcomeBonus // always shown separately, never in monthly
    };
  }

  return {
    MISSING: MISSING,
    SHIFT_AVG_ORDERS: SHIFT_AVG_ORDERS,
    PRICING: PRICING,
    ZONES: ZONES,
    zoneById: zoneById,
    fmtEGP: fmtEGP,
    hourlyWeekly: hourlyWeekly,
    bonusTierFor: bonusTierFor,
    calculate: calculate
  };
})();
