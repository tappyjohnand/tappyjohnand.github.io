// Wafer Works 晶圓工坊：遊戲數值設定
window.CONFIG = {
  seed: 1, // every gameplay random call reads rng(), seeded from this
  volume: { value: 0.5, min: 0, max: 1, step: 0.05 },

  // ---- 關卡模式 (process puzzle) ----
  pass_score: { value: 0.7, min: 0.5, max: 1, step: 0.01 },    // match ratio needed to clear a level
  star2_score: { value: 0.85, min: 0.5, max: 1, step: 0.01 },    // match ratio for two stars
  star3_score: { value: 0.95, min: 0.5, max: 1, step: 0.01 },   // match ratio for three stars (hand-drawn masks are never exact)
  anim_time: { value: 0.7, min: 0.1, max: 2, step: 0.05 },     // seconds an instant process (coat, expose, strip) animates
  etch_rate: { value: 0.8, min: 0.1, max: 4, step: 0.05 },     // layers etched per second while 蝕刻 is held
  dep_rate: { value: 0.8, min: 0.1, max: 4, step: 0.05 },      // layers grown per second while 沉積 is held
  polish_rate: { value: 0.5, min: 0.1, max: 4, step: 0.05 },   // layers the polish plane drops per second while 研磨 is held
  height_tol: { value: 0.25, min: 0.05, max: 0.5, step: 0.05 }, // ± layers a height may miss the target and still match
  offset_pen: { value: 0.1, min: 0, max: 1, step: 0.05 },      // share of the score lost per layer the whole wafer sits too high or low
  offset_max_pen: { value: 0.2, min: 0, max: 1, step: 0.05 },  // most a whole-wafer height shift can cost
  film_min: { value: 0.1, min: 0, max: 0.5, step: 0.05 },     // layers: a film thinner than this does not count as the top material
  edge_px: { value: 1, min: 0, max: 6, step: 1 },              // wafer points either side of a target edge that count at edge_weight
  match_strict: { value: 2.5, min: 1, max: 5, step: 0.1 },     // each share of wrong area costs this many times its size in shape match
  edge_weight: { value: 0.5, min: 0, max: 1, step: 0.05 },     // how much a miss right on a target edge costs, against 1 elsewhere
  dose_px: { value: 2, min: 1, max: 6, step: 1 },              // wafer points 低/高劑量 shrink or grow the exposed pattern
  resist_thick: { value: 0.5, min: 0.1, max: 2, step: 0.1 },   // layers of resist one 塗光阻 adds
  floor_height: { value: 0.3, min: 0, max: 2, step: 0.1 },     // layers of silicon etching can never go below

  // ---- 工廠模式: money and goals ----
  f_start_cash: { value: 4000, min: 1000, max: 20000, step: 100 },     // $ at the start
  f_years: { value: 3, min: 1, max: 10, step: 1 },                      // years the run lasts
  f_year_secs: { value: 300, min: 60, max: 1200, step: 30 },            // real seconds per in-game year
  f_rank_1: { value: 10000, min: 1000, max: 1000000, step: 1000 },      // $ market value at the end for 地方代工廠
  f_rank_2: { value: 25000, min: 1000, max: 1000000, step: 1000 },      // 新興晶圓廠
  f_rank_3: { value: 50000, min: 1000, max: 1000000, step: 1000 },      // 區域龍頭
  f_rank_4: { value: 100000, min: 1000, max: 1000000, step: 1000 },     // 國際大廠
  f_rank_5: { value: 200000, min: 1000, max: 2000000, step: 1000 },     // 護國神山
  f_scale_step: { value: 2500, min: 500, max: 50000, step: 250 },      // $ of market value gained over the starting cash for the first scale step; each step opens the next chapter's designs
  f_scale_grow: { value: 1.6, min: 1, max: 3, step: 0.05 },             // each later scale step needs this many times the gain of the one before
  f_machine_value: { value: 0.7, min: 0, max: 1, step: 0.05 },          // share of build cost counted in market value
  f_sell_ratio: { value: 0.6, min: 0, max: 1, step: 0.05 },     // share of a machine's price paid back when it is sold
  f_yield_k: { value: 1.5, min: 0, max: 5, step: 0.1 },          // yield = 1 - (1 - completion) × this: share of chips that come out first-grade
  f_defect_price: { value: 0.5, min: 0, max: 1, step: 0.05 },    // a second-grade chip's price, share of a first-grade one
  f_wafer_cost: { value: 20, min: 0, max: 200, step: 5 },               // $ per blank wafer the source buys

  // ---- 工廠模式: orders ----
  f_first_deadline: { value: 180, min: 30, max: 600, step: 10 }, // seconds before orders start having deadlines
  f_offer_every: { value: 18, min: 5, max: 180, step: 1 },       // seconds between new customer offers (at most 3 waiting)
  f_orders_per_tier: { value: 1, min: 0, max: 3, step: 1 },     // more orders open at once for every scale tier reached
  f_offer_life: { value: 90, min: 10, max: 600, step: 5 },       // seconds an offer waits for an answer before the customer withdraws it
  f_offer_high_chance: { value: 0.2, min: 0, max: 1, step: 0.05 }, // chance an offer comes from a higher tier than the factory's scale
  f_offer_high_reach: { value: 3, min: 1, max: 6, step: 1 },        // how many tiers above it such an offer can reach
  f_price_spread: { value: 0.25, min: 0, max: 1, step: 0.05 },      // an offer's price floats this share above or below the going rate
  f_offer_known_chance: { value: 0.4, min: 0, max: 1, step: 0.05 }, // chance an offer is for a design already researched (when one is free)
  f_offer_good_w: { value: 3, min: 1, max: 10, step: 0.5 },          // how much likelier a researched design above 85% completion is picked
  f_offer_new_bias: { value: 0.6, min: 0, max: 1, step: 0.05 },  // chance an offer is from the newest two chapters open rather than any open one
  f_max_orders: { value: 3, min: 1, max: 6, step: 1 },           // accepted orders at once at the start (one more per tier, see f_orders_per_tier)
  f_price_base: { value: 210, min: 0, max: 1000, step: 5 },       // $ per chip every design is worth
  f_price_per_step: { value: 65, min: 0, max: 200, step: 0.5 },    // $ per chip more for each step of the design's shortest recipe
  f_deadline_base: { value: 60, min: 10, max: 300, step: 5 },    // seconds every deadline order gets
  f_deadline_per_chip: { value: 12, min: 2, max: 60, step: 1 },  // extra seconds per chip ordered
  f_order_bonus: { value: 0.3, min: 0, max: 2, step: 0.05 },     // completion bonus, share of the order's value
  f_rush_chance: { value: 0.22, min: 0, max: 1, step: 0.02 },   // chance an offer, once deadlines start, is a rush order
  f_rush_price: { value: 1.4, min: 1, max: 3, step: 0.05 },     // a rush order pays this many times the going rate
  f_rush_time: { value: 0.55, min: 0.2, max: 1, step: 0.05 },   // and gives this share of the usual time
  f_late_penalty: { value: 0.25, min: 0, max: 2, step: 0.05 },   // late fine, share of the order's full price
  f_spot_ratio: { value: 0.6, min: 0, max: 1.5, step: 0.05 },    // price for a chip with no open order, share of its order price

  // ---- 工廠模式: machines (seconds per wafer) ----
  f_crane_speed: { value: 7, min: 0.5, max: 12, step: 0.1 },   // tiles per second a ceiling crane travels
  f_crane_grab: { value: 0.28, min: 0.1, max: 4, step: 0.02 },     // seconds to lower the claw, take or leave a wafer, and lift
  f_crane_start: { value: 1, min: 0, max: 5, step: 1 },          // cranes the empty factory comes with
  f_wip_per_machine: { value: 1, min: 0.25, max: 4, step: 0.25 }, // wafers allowed on the floor at once, per machine
  // ---- 工廠模式: wear, breakdowns, workers ----
  f_wage: { value: 1, min: 0, max: 20, step: 0.25 },             // $ per second each worker is paid
  f_walk_speed: { value: 2.5, min: 0.5, max: 8, step: 0.25 },    // tiles per second a worker walks
  f_wear: { value: 0.004, min: 0, max: 0.05, step: 0.001 },      // stability a machine loses per second
  f_wear_yield_k: { value: 0.4, min: 0, max: 2, step: 0.05 },    // chance a step is spoiled = (1 - stability) × this
  f_break_rate: { value: 0.006, min: 0, max: 0.05, step: 0.0005 }, // breakdowns per second while working, when new
  f_break_cond_k: { value: 2, min: 0, max: 10, step: 0.5 },      // how much more often a worn machine breaks: × (1 + this × wear)
  f_maint_at: { value: 0.75, min: 0, max: 1, step: 0.05 },        // stability below which a worker comes to service it
  f_maint_time: { value: 3, min: 0.5, max: 20, step: 0.5 },      // seconds a service takes
  f_repair_time: { value: 5, min: 0.5, max: 30, step: 0.5 },     // seconds a repair takes
  f_swap_wait: { value: 4, min: 0.5, max: 30, step: 0.5 },       // seconds a finished wafer waits before a crane may swap it with a full machine's
  f_src_time: { value: 1.5, min: 0.25, max: 10, step: 0.05 },
  f_coat_time: { value: 0.85, min: 0.25, max: 10, step: 0.05 },
  f_strip_time: { value: 0.85, min: 0.25, max: 10, step: 0.05 },
  f_expose_time: { value: 2.3, min: 0.25, max: 15, step: 0.05 },
  f_etch_time: { value: 1.7, min: 0.25, max: 15, step: 0.05 },
  f_dep_time: { value: 1.7, min: 0.25, max: 15, step: 0.05 },
  f_polish_time: { value: 1.15, min: 0.25, max: 15, step: 0.05 },

  // ---- 工廠模式: build cost ($) ----
  f_cost_crane: { value: 300, min: 0, max: 5000, step: 50 },
  f_cost_src: { value: 200, min: 0, max: 3000, step: 50 },
  f_cost_coat: { value: 300, min: 0, max: 5000, step: 50 },
  f_cost_strip: { value: 300, min: 0, max: 5000, step: 50 },
  f_cost_expose: { value: 1200, min: 0, max: 10000, step: 50 },
  f_cost_etch: { value: 500, min: 0, max: 5000, step: 50 },
  f_cost_dep: { value: 600, min: 0, max: 5000, step: 50 },
  f_cost_polish: { value: 500, min: 0, max: 5000, step: 50 },
  f_cost_dock: { value: 100, min: 0, max: 2000, step: 50 },

  // ---- 工廠模式: upkeep ($ per second while built) ----
  f_up_crane: { value: 0.5, min: 0, max: 20, step: 0.5 },
  f_up_src: { value: 0.5, min: 0, max: 20, step: 0.5 },
  f_up_coat: { value: 0.5, min: 0, max: 20, step: 0.5 },
  f_up_strip: { value: 0.5, min: 0, max: 20, step: 0.5 },
  f_up_expose: { value: 1.5, min: 0, max: 40, step: 0.5 },
  f_up_etch: { value: 1, min: 0, max: 20, step: 0.5 },
  f_up_dep: { value: 1, min: 0, max: 20, step: 0.5 },
  f_up_polish: { value: 1, min: 0, max: 20, step: 0.5 },

  // ---- 工廠模式: machine upgrades and 先進製程 ----
  f_upg_max: { value: 2, min: 0, max: 4, step: 1 },              // upgrades a machine can take (Lv1 → Lv3)
  f_upg_cost: { value: 1.2, min: 0, max: 5, step: 0.1 },          // an upgrade costs this × the machine's price × the level it goes to
  f_upg_speed: { value: 0.7, min: 0.2, max: 1, step: 0.05 },      // each level multiplies the machine's step time by this
  f_upg_break: { value: 0.5, min: 0, max: 1, step: 0.05 },        // and its breakdown rate by this
  f_adv_fee: { value: 900, min: 0, max: 10000, step: 50 },        // $ to open 先進製程 R&D, per scale step the design is above the factory's
  f_adv_price: { value: 1.5, min: 1, max: 4, step: 0.05 },        // a 先進製程 design's orders pay this many times the going rate

  // ---- 研發室: what each action costs ($; etch, deposit and polish per layer) ----
  f_rd_coat: { value: 20, min: 0, max: 500, step: 5 },
  f_rd_expose: { value: 60, min: 0, max: 1000, step: 5 },
  f_rd_strip: { value: 10, min: 0, max: 500, step: 5 },
  f_rd_etch: { value: 40, min: 0, max: 1000, step: 5 },
  f_rd_dep: { value: 50, min: 0, max: 1000, step: 5 },
  f_rd_polish: { value: 30, min: 0, max: 1000, step: 5 },
  f_rd_wafer: { value: 50, min: 0, max: 1000, step: 5 },   // 換新晶片
};
