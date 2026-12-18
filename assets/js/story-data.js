// Data for the interactive charts of the data story.
// Values come from results.ipynb (sections 3 to 11). Figure 12 comes from
// rq3_plots.escalation_rate_grid and figure 15 from rq3_plots.inspection_curve, on the
// same event table and final model as the notebook; figures 3 and 18 are read from the
// notebook's own plots (rounded to 0.01).
window.STORY_DATA = {
 "sankey": {
  "history": [
   {
    "id": "none",
    "label": "No prior link",
    "n": 17971
   },
   {
    "id": "1-2",
    "label": "1–2 prior links",
    "n": 7320
   },
   {
    "id": "3-10",
    "label": "3–10 prior links",
    "n": 4769
   },
   {
    "id": "11+",
    "label": "11+ prior links",
    "n": 1690
   }
  ],
  "outcomes": [
   {
    "id": "silence",
    "label": "Silence"
   },
   {
    "id": "target_inactive",
    "label": "Target inactive"
   },
   {
    "id": "renewed_exchange",
    "label": "Renewed exchange"
   },
   {
    "id": "repeated_attack",
    "label": "Repeated attack"
   },
   {
    "id": "retaliation",
    "label": "Retaliation"
   }
  ],
  "flows": {
   "none": [
    13030,
    2263,
    2176,
    427,
    75
   ],
   "1-2": [
    4185,
    409,
    2331,
    295,
    100
   ],
   "3-10": [
    1602,
    145,
    2641,
    186,
    195
   ],
   "11+": [
    145,
    12,
    1272,
    25,
    236
   ]
  }
 },
 "activity": {
  "bins": [
   "none",
   "1-2",
   "3-10",
   "11+"
  ],
  "labels": [
   "None",
   "1–2",
   "3–10",
   "11+"
  ],
  "terciles": [
   "low",
   "medium",
   "high"
  ],
  "continued": {
   "low": [
    0.174,
    0.446,
    0.73,
    0.949
   ],
   "medium": [
    0.16,
    0.371,
    0.657,
    0.908
   ],
   "high": [
    0.178,
    0.373,
    0.604,
    0.903
   ]
  },
  "retaliation": {
   "low": [
    0.005,
    0.017,
    0.04,
    0.098
   ],
   "medium": [
    0.003,
    0.011,
    0.028,
    0.134
   ],
   "high": [
    0.006,
    0.015,
    0.056,
    0.162
   ]
  }
 },
 "cox": {
  "order": [
   "negative",
   "log_prior_same",
   "log_prior_reverse",
   "log_source_activity",
   "log_target_activity",
   "title_link",
   "similarity"
  ],
  "labels": {
   "negative": "Starting link is negative",
   "log_prior_same": "Prior links A → B (×2.7)",
   "log_prior_reverse": "Prior links B → A (×2.7)",
   "log_source_activity": "Activity of A (×2.7)",
   "log_target_activity": "Activity of B (×2.7)",
   "title_link": "Link in a title (vs body)",
   "similarity": "Audience similarity (0 → 1)"
  },
  "models": {
   "base": {
    "name": "History and activity",
    "n_links": 237456,
    "n_events": 8569,
    "rows": {
     "negative": {
      "hr": 1.7013,
      "lo": 1.552,
      "hi": 1.8649,
      "p": 0.0
     },
     "log_prior_same": {
      "hr": 0.8156,
      "lo": 0.7731,
      "hi": 0.8605,
      "p": 0.0
     },
     "log_prior_reverse": {
      "hr": 2.861,
      "lo": 2.6909,
      "hi": 3.0418,
      "p": 0.0
     },
     "log_source_activity": {
      "hr": 1.1142,
      "lo": 1.083,
      "hi": 1.1462,
      "p": 0.0
     },
     "log_target_activity": {
      "hr": 1.1571,
      "lo": 1.0749,
      "hi": 1.2455,
      "p": 0.0001
     },
     "title_link": {
      "hr": 1.1157,
      "lo": 1.0198,
      "hi": 1.2205,
      "p": 0.017
     }
    }
   },
   "sim": {
    "name": "+ audience similarity",
    "rows": {
     "negative": {
      "hr": 1.797,
      "lo": 1.6383,
      "hi": 1.971,
      "p": 0.0
     },
     "log_prior_same": {
      "hr": 0.806,
      "lo": 0.7586,
      "hi": 0.8562,
      "p": 0.0
     },
     "log_prior_reverse": {
      "hr": 2.5699,
      "lo": 2.4306,
      "hi": 2.7172,
      "p": 0.0
     },
     "log_source_activity": {
      "hr": 1.1364,
      "lo": 1.0928,
      "hi": 1.1818,
      "p": 0.0
     },
     "log_target_activity": {
      "hr": 1.2019,
      "lo": 1.1123,
      "hi": 1.2986,
      "p": 0.0
     },
     "title_link": {
      "hr": 1.0767,
      "lo": 0.9804,
      "hi": 1.1825,
      "p": 0.122
     },
     "similarity": {
      "hr": 2.2815,
      "lo": 1.5451,
      "hi": 3.3688,
      "p": 0.0
     }
    }
   }
  }
 },
 "rq2": {
  "steps": [
   {
    "id": "raw",
    "label": "Raw",
    "neg": 0.0102,
    "ref": 0.0089,
    "ratio": 1.1405
   },
   {
    "id": "activity",
    "label": "Same activity",
    "neg": 0.0102,
    "ref": 0.0077,
    "ratio": 1.3289
   },
   {
    "id": "both",
    "label": "Same activity and number of shared targets",
    "neg": 0.0102,
    "ref": 0.0109,
    "ratio": 0.9383
   }
  ],
  "null": {
   "mean": 0.0077,
   "lo": 0.0072,
   "hi": 0.0081,
   "n": 50
  },
  "pairs_neg": 115850,
  "pairs_ref": 159924
 },
 "inspection": {
  "n": 6675,
  "positives": 68,
  "curve": [
   {
    "share": 0.005,
    "inspected": 33,
    "found": 10,
    "false_alerts": 23,
    "missed": 58,
    "random_expected": 0.336
   },
   {
    "share": 0.01,
    "inspected": 67,
    "found": 20,
    "false_alerts": 47,
    "missed": 48,
    "random_expected": 0.683
   },
   {
    "share": 0.015,
    "inspected": 100,
    "found": 23,
    "false_alerts": 77,
    "missed": 45,
    "random_expected": 1.019
   },
   {
    "share": 0.02,
    "inspected": 134,
    "found": 26,
    "false_alerts": 108,
    "missed": 42,
    "random_expected": 1.365
   },
   {
    "share": 0.025,
    "inspected": 167,
    "found": 31,
    "false_alerts": 136,
    "missed": 37,
    "random_expected": 1.701
   },
   {
    "share": 0.03,
    "inspected": 200,
    "found": 34,
    "false_alerts": 166,
    "missed": 34,
    "random_expected": 2.037
   },
   {
    "share": 0.035,
    "inspected": 234,
    "found": 37,
    "false_alerts": 197,
    "missed": 31,
    "random_expected": 2.384
   },
   {
    "share": 0.04,
    "inspected": 267,
    "found": 38,
    "false_alerts": 229,
    "missed": 30,
    "random_expected": 2.72
   },
   {
    "share": 0.045,
    "inspected": 300,
    "found": 43,
    "false_alerts": 257,
    "missed": 25,
    "random_expected": 3.056
   },
   {
    "share": 0.05,
    "inspected": 334,
    "found": 45,
    "false_alerts": 289,
    "missed": 23,
    "random_expected": 3.403
   },
   {
    "share": 0.055,
    "inspected": 367,
    "found": 46,
    "false_alerts": 321,
    "missed": 22,
    "random_expected": 3.739
   },
   {
    "share": 0.06,
    "inspected": 400,
    "found": 46,
    "false_alerts": 354,
    "missed": 22,
    "random_expected": 4.075
   },
   {
    "share": 0.065,
    "inspected": 434,
    "found": 46,
    "false_alerts": 388,
    "missed": 22,
    "random_expected": 4.421
   },
   {
    "share": 0.07,
    "inspected": 467,
    "found": 46,
    "false_alerts": 421,
    "missed": 22,
    "random_expected": 4.757
   },
   {
    "share": 0.075,
    "inspected": 501,
    "found": 46,
    "false_alerts": 455,
    "missed": 22,
    "random_expected": 5.104
   },
   {
    "share": 0.08,
    "inspected": 534,
    "found": 46,
    "false_alerts": 488,
    "missed": 22,
    "random_expected": 5.44
   },
   {
    "share": 0.085,
    "inspected": 567,
    "found": 46,
    "false_alerts": 521,
    "missed": 22,
    "random_expected": 5.776
   },
   {
    "share": 0.09,
    "inspected": 601,
    "found": 46,
    "false_alerts": 555,
    "missed": 22,
    "random_expected": 6.123
   },
   {
    "share": 0.095,
    "inspected": 634,
    "found": 47,
    "false_alerts": 587,
    "missed": 21,
    "random_expected": 6.459
   },
   {
    "share": 0.1,
    "inspected": 668,
    "found": 47,
    "false_alerts": 621,
    "missed": 21,
    "random_expected": 6.805
   },
   {
    "share": 0.105,
    "inspected": 701,
    "found": 48,
    "false_alerts": 653,
    "missed": 20,
    "random_expected": 7.141
   },
   {
    "share": 0.11,
    "inspected": 734,
    "found": 48,
    "false_alerts": 686,
    "missed": 20,
    "random_expected": 7.477
   },
   {
    "share": 0.115,
    "inspected": 768,
    "found": 48,
    "false_alerts": 720,
    "missed": 20,
    "random_expected": 7.824
   },
   {
    "share": 0.12,
    "inspected": 801,
    "found": 48,
    "false_alerts": 753,
    "missed": 20,
    "random_expected": 8.16
   },
   {
    "share": 0.125,
    "inspected": 834,
    "found": 48,
    "false_alerts": 786,
    "missed": 20,
    "random_expected": 8.496
   },
   {
    "share": 0.13,
    "inspected": 868,
    "found": 50,
    "false_alerts": 818,
    "missed": 18,
    "random_expected": 8.843
   },
   {
    "share": 0.135,
    "inspected": 901,
    "found": 50,
    "false_alerts": 851,
    "missed": 18,
    "random_expected": 9.179
   },
   {
    "share": 0.14,
    "inspected": 935,
    "found": 52,
    "false_alerts": 883,
    "missed": 16,
    "random_expected": 9.525
   },
   {
    "share": 0.145,
    "inspected": 968,
    "found": 52,
    "false_alerts": 916,
    "missed": 16,
    "random_expected": 9.861
   },
   {
    "share": 0.15,
    "inspected": 1001,
    "found": 52,
    "false_alerts": 949,
    "missed": 16,
    "random_expected": 10.197
   },
   {
    "share": 0.155,
    "inspected": 1035,
    "found": 52,
    "false_alerts": 983,
    "missed": 16,
    "random_expected": 10.544
   },
   {
    "share": 0.16,
    "inspected": 1068,
    "found": 52,
    "false_alerts": 1016,
    "missed": 16,
    "random_expected": 10.88
   },
   {
    "share": 0.165,
    "inspected": 1101,
    "found": 52,
    "false_alerts": 1049,
    "missed": 16,
    "random_expected": 11.216
   },
   {
    "share": 0.17,
    "inspected": 1135,
    "found": 53,
    "false_alerts": 1082,
    "missed": 15,
    "random_expected": 11.563
   },
   {
    "share": 0.175,
    "inspected": 1168,
    "found": 53,
    "false_alerts": 1115,
    "missed": 15,
    "random_expected": 11.899
   },
   {
    "share": 0.18,
    "inspected": 1202,
    "found": 53,
    "false_alerts": 1149,
    "missed": 15,
    "random_expected": 12.245
   },
   {
    "share": 0.185,
    "inspected": 1235,
    "found": 53,
    "false_alerts": 1182,
    "missed": 15,
    "random_expected": 12.581
   },
   {
    "share": 0.19,
    "inspected": 1268,
    "found": 54,
    "false_alerts": 1214,
    "missed": 14,
    "random_expected": 12.917
   },
   {
    "share": 0.195,
    "inspected": 1302,
    "found": 54,
    "false_alerts": 1248,
    "missed": 14,
    "random_expected": 13.264
   },
   {
    "share": 0.2,
    "inspected": 1335,
    "found": 56,
    "false_alerts": 1279,
    "missed": 12,
    "random_expected": 13.6
   },
   {
    "share": 0.205,
    "inspected": 1368,
    "found": 56,
    "false_alerts": 1312,
    "missed": 12,
    "random_expected": 13.936
   },
   {
    "share": 0.21,
    "inspected": 1402,
    "found": 56,
    "false_alerts": 1346,
    "missed": 12,
    "random_expected": 14.283
   },
   {
    "share": 0.215,
    "inspected": 1435,
    "found": 57,
    "false_alerts": 1378,
    "missed": 11,
    "random_expected": 14.619
   },
   {
    "share": 0.22,
    "inspected": 1468,
    "found": 57,
    "false_alerts": 1411,
    "missed": 11,
    "random_expected": 14.955
   },
   {
    "share": 0.225,
    "inspected": 1502,
    "found": 58,
    "false_alerts": 1444,
    "missed": 10,
    "random_expected": 15.301
   },
   {
    "share": 0.23,
    "inspected": 1535,
    "found": 59,
    "false_alerts": 1476,
    "missed": 9,
    "random_expected": 15.637
   },
   {
    "share": 0.235,
    "inspected": 1569,
    "found": 59,
    "false_alerts": 1510,
    "missed": 9,
    "random_expected": 15.984
   },
   {
    "share": 0.24,
    "inspected": 1602,
    "found": 60,
    "false_alerts": 1542,
    "missed": 8,
    "random_expected": 16.32
   },
   {
    "share": 0.245,
    "inspected": 1635,
    "found": 60,
    "false_alerts": 1575,
    "missed": 8,
    "random_expected": 16.656
   },
   {
    "share": 0.25,
    "inspected": 1669,
    "found": 60,
    "false_alerts": 1609,
    "missed": 8,
    "random_expected": 17.003
   },
   {
    "share": 0.255,
    "inspected": 1702,
    "found": 60,
    "false_alerts": 1642,
    "missed": 8,
    "random_expected": 17.339
   },
   {
    "share": 0.26,
    "inspected": 1736,
    "found": 60,
    "false_alerts": 1676,
    "missed": 8,
    "random_expected": 17.685
   },
   {
    "share": 0.265,
    "inspected": 1769,
    "found": 60,
    "false_alerts": 1709,
    "missed": 8,
    "random_expected": 18.021
   },
   {
    "share": 0.27,
    "inspected": 1802,
    "found": 61,
    "false_alerts": 1741,
    "missed": 7,
    "random_expected": 18.357
   },
   {
    "share": 0.275,
    "inspected": 1836,
    "found": 61,
    "false_alerts": 1775,
    "missed": 7,
    "random_expected": 18.704
   },
   {
    "share": 0.28,
    "inspected": 1869,
    "found": 61,
    "false_alerts": 1808,
    "missed": 7,
    "random_expected": 19.04
   },
   {
    "share": 0.285,
    "inspected": 1902,
    "found": 61,
    "false_alerts": 1841,
    "missed": 7,
    "random_expected": 19.376
   },
   {
    "share": 0.29,
    "inspected": 1936,
    "found": 61,
    "false_alerts": 1875,
    "missed": 7,
    "random_expected": 19.723
   },
   {
    "share": 0.295,
    "inspected": 1969,
    "found": 62,
    "false_alerts": 1907,
    "missed": 6,
    "random_expected": 20.059
   },
   {
    "share": 0.3,
    "inspected": 2002,
    "found": 62,
    "false_alerts": 1940,
    "missed": 6,
    "random_expected": 20.395
   },
   {
    "share": 0.305,
    "inspected": 2036,
    "found": 63,
    "false_alerts": 1973,
    "missed": 5,
    "random_expected": 20.741
   },
   {
    "share": 0.31,
    "inspected": 2069,
    "found": 63,
    "false_alerts": 2006,
    "missed": 5,
    "random_expected": 21.077
   },
   {
    "share": 0.315,
    "inspected": 2103,
    "found": 64,
    "false_alerts": 2039,
    "missed": 4,
    "random_expected": 21.424
   },
   {
    "share": 0.32,
    "inspected": 2136,
    "found": 65,
    "false_alerts": 2071,
    "missed": 3,
    "random_expected": 21.76
   },
   {
    "share": 0.325,
    "inspected": 2169,
    "found": 65,
    "false_alerts": 2104,
    "missed": 3,
    "random_expected": 22.096
   },
   {
    "share": 0.33,
    "inspected": 2203,
    "found": 65,
    "false_alerts": 2138,
    "missed": 3,
    "random_expected": 22.443
   },
   {
    "share": 0.335,
    "inspected": 2236,
    "found": 65,
    "false_alerts": 2171,
    "missed": 3,
    "random_expected": 22.779
   },
   {
    "share": 0.34,
    "inspected": 2270,
    "found": 65,
    "false_alerts": 2205,
    "missed": 3,
    "random_expected": 23.125
   },
   {
    "share": 0.345,
    "inspected": 2303,
    "found": 65,
    "false_alerts": 2238,
    "missed": 3,
    "random_expected": 23.461
   },
   {
    "share": 0.35,
    "inspected": 2336,
    "found": 65,
    "false_alerts": 2271,
    "missed": 3,
    "random_expected": 23.797
   },
   {
    "share": 0.355,
    "inspected": 2370,
    "found": 65,
    "false_alerts": 2305,
    "missed": 3,
    "random_expected": 24.144
   },
   {
    "share": 0.36,
    "inspected": 2403,
    "found": 65,
    "false_alerts": 2338,
    "missed": 3,
    "random_expected": 24.48
   },
   {
    "share": 0.365,
    "inspected": 2436,
    "found": 65,
    "false_alerts": 2371,
    "missed": 3,
    "random_expected": 24.816
   },
   {
    "share": 0.37,
    "inspected": 2470,
    "found": 65,
    "false_alerts": 2405,
    "missed": 3,
    "random_expected": 25.163
   },
   {
    "share": 0.375,
    "inspected": 2503,
    "found": 65,
    "false_alerts": 2438,
    "missed": 3,
    "random_expected": 25.499
   },
   {
    "share": 0.38,
    "inspected": 2536,
    "found": 65,
    "false_alerts": 2471,
    "missed": 3,
    "random_expected": 25.835
   },
   {
    "share": 0.385,
    "inspected": 2570,
    "found": 65,
    "false_alerts": 2505,
    "missed": 3,
    "random_expected": 26.181
   },
   {
    "share": 0.39,
    "inspected": 2603,
    "found": 65,
    "false_alerts": 2538,
    "missed": 3,
    "random_expected": 26.517
   },
   {
    "share": 0.395,
    "inspected": 2637,
    "found": 65,
    "false_alerts": 2572,
    "missed": 3,
    "random_expected": 26.864
   },
   {
    "share": 0.4,
    "inspected": 2670,
    "found": 65,
    "false_alerts": 2605,
    "missed": 3,
    "random_expected": 27.2
   },
   {
    "share": 0.405,
    "inspected": 2703,
    "found": 65,
    "false_alerts": 2638,
    "missed": 3,
    "random_expected": 27.536
   },
   {
    "share": 0.41,
    "inspected": 2737,
    "found": 65,
    "false_alerts": 2672,
    "missed": 3,
    "random_expected": 27.883
   },
   {
    "share": 0.415,
    "inspected": 2770,
    "found": 66,
    "false_alerts": 2704,
    "missed": 2,
    "random_expected": 28.219
   },
   {
    "share": 0.42,
    "inspected": 2804,
    "found": 66,
    "false_alerts": 2738,
    "missed": 2,
    "random_expected": 28.565
   },
   {
    "share": 0.425,
    "inspected": 2837,
    "found": 66,
    "false_alerts": 2771,
    "missed": 2,
    "random_expected": 28.901
   },
   {
    "share": 0.43,
    "inspected": 2870,
    "found": 66,
    "false_alerts": 2804,
    "missed": 2,
    "random_expected": 29.237
   },
   {
    "share": 0.435,
    "inspected": 2904,
    "found": 66,
    "false_alerts": 2838,
    "missed": 2,
    "random_expected": 29.584
   },
   {
    "share": 0.44,
    "inspected": 2937,
    "found": 66,
    "false_alerts": 2871,
    "missed": 2,
    "random_expected": 29.92
   },
   {
    "share": 0.445,
    "inspected": 2970,
    "found": 66,
    "false_alerts": 2904,
    "missed": 2,
    "random_expected": 30.256
   },
   {
    "share": 0.45,
    "inspected": 3004,
    "found": 66,
    "false_alerts": 2938,
    "missed": 2,
    "random_expected": 30.603
   },
   {
    "share": 0.455,
    "inspected": 3037,
    "found": 66,
    "false_alerts": 2971,
    "missed": 2,
    "random_expected": 30.939
   },
   {
    "share": 0.46,
    "inspected": 3070,
    "found": 66,
    "false_alerts": 3004,
    "missed": 2,
    "random_expected": 31.275
   },
   {
    "share": 0.465,
    "inspected": 3104,
    "found": 66,
    "false_alerts": 3038,
    "missed": 2,
    "random_expected": 31.621
   },
   {
    "share": 0.47,
    "inspected": 3137,
    "found": 66,
    "false_alerts": 3071,
    "missed": 2,
    "random_expected": 31.957
   },
   {
    "share": 0.475,
    "inspected": 3171,
    "found": 66,
    "false_alerts": 3105,
    "missed": 2,
    "random_expected": 32.304
   },
   {
    "share": 0.48,
    "inspected": 3204,
    "found": 66,
    "false_alerts": 3138,
    "missed": 2,
    "random_expected": 32.64
   },
   {
    "share": 0.485,
    "inspected": 3237,
    "found": 66,
    "false_alerts": 3171,
    "missed": 2,
    "random_expected": 32.976
   },
   {
    "share": 0.49,
    "inspected": 3271,
    "found": 66,
    "false_alerts": 3205,
    "missed": 2,
    "random_expected": 33.323
   },
   {
    "share": 0.495,
    "inspected": 3304,
    "found": 66,
    "false_alerts": 3238,
    "missed": 2,
    "random_expected": 33.659
   },
   {
    "share": 0.5,
    "inspected": 3338,
    "found": 66,
    "false_alerts": 3272,
    "missed": 2,
    "random_expected": 34.005
   }
  ]
 },
 "who": {
  "activity": [
   "0",
   "1–5",
   "6–30",
   "31+"
  ],
  "yes": [
   [
    5,
    382
   ],
   [
    40,
    1282
   ],
   [
    70,
    1873
   ],
   [
    112,
    962
   ]
  ],
  "no": [
   [
    13,
    5674
   ],
   [
    13,
    9324
   ],
   [
    26,
    9338
   ],
   [
    19,
    3074
   ]
  ]
 },
 "models": {
  "baseline_val": 0.0126,
  "baseline_test": 0.0102,
  "rows": [
   {
    "id": "text only",
    "label": "Text only",
    "val": [
     0.0231,
     0.0164,
     0.0352
    ]
   },
   {
    "id": "history (reference)",
    "label": "Basic history",
    "val": [
     0.1029,
     0.0679,
     0.1627
    ]
   },
   {
    "id": "history + text",
    "label": "Basic history + text",
    "val": [
     0.1056,
     0.0717,
     0.1649
    ]
   },
   {
    "id": "history + all 86 text (L1)",
    "label": "Basic history + 86 text features",
    "val": [
     0.0983,
     0.061,
     0.17
    ]
   },
   {
    "id": "history + network",
    "label": "Detailed history + network",
    "val": [
     0.2042,
     0.1389,
     0.3108
    ]
   },
   {
    "id": "history + network + text",
    "label": "Detailed history + network + text",
    "val": [
     0.2359,
     0.1544,
     0.3477
    ]
   },
   {
    "id": "random forest",
    "label": "Random forest: detailed history + text",
    "val": [
     0.2521,
     0.1707,
     0.38
    ]
   },
   {
    "id": "history enriched",
    "label": "Detailed history",
    "val": [
     0.2416,
     0.1616,
     0.3572
    ],
    "test": [
     0.199,
     0.1239,
     0.2883
    ]
   },
   {
    "id": "history enriched + text",
    "label": "Detailed history + text",
    "val": [
     0.2786,
     0.1826,
     0.3962
    ],
    "test": [
     0.1974,
     0.1234,
     0.29
    ]
   }
  ]
 },
 "rq4": {
  "body": {
   "posts": 18896,
   "sources": 4154,
   "sources20": 125,
   "share20": 0.5279
  },
  "title": {
   "posts": 61140,
   "sources": 6217,
   "sources20": 325,
   "share20": 0.7721
  }
 },
 "similarity": [
  {
   "id": "retaliation",
   "label": "Retaliation",
   "n": 590,
   "mean": 0.5981,
   "q25": 0.4255,
   "median": 0.6151,
   "q75": 0.801
  },
  {
   "id": "renewed_exchange",
   "label": "Renewed exchange",
   "n": 7938,
   "mean": 0.4947,
   "q25": 0.2824,
   "median": 0.4914,
   "q75": 0.716
  },
  {
   "id": "target_inactive",
   "label": "Target inactive",
   "n": 2182,
   "mean": 0.4595,
   "q25": 0.2966,
   "median": 0.4405,
   "q75": 0.6256
  },
  {
   "id": "silence",
   "label": "Silence",
   "n": 16540,
   "mean": 0.3954,
   "q25": 0.2211,
   "median": 0.3822,
   "q75": 0.5603
  },
  {
   "id": "repeated_attack",
   "label": "Repeated attack",
   "n": 851,
   "mean": 0.3843,
   "q25": 0.2258,
   "median": 0.3741,
   "q75": 0.5333
  },
  {
   "id": "random",
   "label": "Random pairs",
   "n": 19999,
   "mean": 0.5448,
   "q25": 0.3743,
   "median": 0.5233,
   "q75": 0.7904
  }
 ],
 "dose": [
  {
   "label": "1",
   "pairs": 102655,
   "new_links": 798,
   "rate": 0.0078,
   "lo": 0.0073,
   "hi": 0.0083
  },
  {
   "label": "2",
   "pairs": 7765,
   "new_links": 198,
   "rate": 0.0255,
   "lo": 0.0222,
   "hi": 0.0292
  },
  {
   "label": "3–5",
   "pairs": 4006,
   "new_links": 118,
   "rate": 0.0295,
   "lo": 0.0247,
   "hi": 0.0352
  },
  {
   "label": "6+",
   "pairs": 1424,
   "new_links": 65,
   "rate": 0.0456,
   "lo": 0.036,
   "hi": 0.0578
  }
 ],
 "first_sign": [
  {
   "label": "Shared negative target",
   "n": 1179,
   "share": 0.1985
  },
  {
   "label": "Shared non-negative target only",
   "n": 1427,
   "share": 0.0876
  },
  {
   "label": "All links, 2014–2017",
   "n": 858488,
   "share": 0.0958
  }
 ],
 "text_gain": [
  {
   "label": "Validation",
   "sub": "used to develop the models",
   "diff": 0.037,
   "lo": -0.0107,
   "hi": 0.0761,
   "better": 0.926
  },
  {
   "label": "Test",
   "sub": "never seen, evaluated once",
   "diff": -0.0016,
   "lo": -0.0373,
   "hi": 0.0392,
   "better": 0.502
  }
 ],
 "importance": {
  "ap": 0.2416,
  "rows": [
   {
    "id": "prior_reverse",
    "label": "B had linked to A before",
    "mean": 0.1938,
    "sd": 0.0075
   },
   {
    "id": "target_activity_30d",
    "label": "B's activity in the last 30 days",
    "mean": 0.1596,
    "sd": 0.0136
   },
   {
    "id": "target_activity",
    "label": "B's activity before the attack (all time)",
    "mean": 0.0908,
    "sd": 0.0141
   },
   {
    "id": "target_negative_share",
    "label": "Share of B's links that are hostile",
    "mean": 0.0689,
    "sd": 0.0102
   },
   {
    "id": "no_prior_pair_link",
    "label": "A and B had never linked",
    "mean": 0.0689,
    "sd": 0.0244
   },
   {
    "id": "prior_same",
    "label": "A had linked to B before",
    "mean": 0.0357,
    "sd": 0.0107
   },
   {
    "id": "days_since_pair_link",
    "label": "Days since the last A–B link",
    "mean": 0.0327,
    "sd": 0.0088
   },
   {
    "id": "prior_reverse_negative_share",
    "label": "Share of B → A links that were hostile",
    "mean": 0.0059,
    "sd": 0.0062
   },
   {
    "id": "source_activity",
    "label": "A's activity before the attack (all time)",
    "mean": 0.0027,
    "sd": 0.0046
   },
   {
    "id": "source_activity_30d",
    "label": "A's activity in the last 30 days",
    "mean": 0.0023,
    "sd": 0.0061
   },
   {
    "id": "link_location",
    "label": "Link in title or body",
    "mean": 0.0001,
    "sd": 0.0047
   },
   {
    "id": "source_negative_share",
    "label": "Share of A's links that are hostile",
    "mean": -0.0009,
    "sd": 0.0048
   },
   {
    "id": "prior_reverse_negative",
    "label": "Hostile links from B to A before",
    "mean": -0.0045,
    "sd": 0.0047
   }
  ]
 },
 "baseline": {
  "median": {
   "body": [
    0.1572,
    0.0211
   ],
   "title": [
    0.0599,
    0.0185
   ]
  },
  "rows": [
   {
    "id": "n_words",
    "label": "Post length (words)",
    "body": [
     0.4127,
     0.0333
    ],
    "title": [
     0.2361,
     0.0384
    ]
   },
   {
    "id": "frac_special",
    "label": "Special characters",
    "body": [
     0.3797,
     0.0309
    ],
    "title": [
     0.0977,
     0.0423
    ]
   },
   {
    "id": "liwc_ppron",
    "label": "Personal pronouns",
    "body": [
     0.379,
     0.03
    ],
    "title": [
     0.0935,
     0.0173
    ]
   },
   {
    "id": "liwc_pronoun",
    "label": "All pronouns",
    "body": [
     0.3596,
     0.0229
    ],
    "title": [
     0.0897,
     0.02
    ]
   },
   {
    "id": "liwc_i",
    "label": "First person (I, me)",
    "body": [
     0.3504,
     0.0329
    ],
    "title": [
     0.1177,
     0.0203
    ]
   },
   {
    "id": "avg_word_len",
    "label": "Word length",
    "body": [
     0.3455,
     0.0287
    ],
    "title": [
     0.094,
     0.0203
    ]
   },
   {
    "id": "frac_stopwords",
    "label": "Stopwords",
    "body": [
     0.3401,
     0.024
    ],
    "title": [
     0.1288,
     0.0255
    ]
   },
   {
    "id": "liwc_relig",
    "label": "Religion words",
    "body": [
     0.3329,
     0.02
    ],
    "title": null
   },
   {
    "id": "liwc_body",
    "label": "Body words",
    "body": [
     0.3219,
     0.0341
    ],
    "title": [
     0.0903,
     0.0498
    ]
   },
   {
    "id": "liwc_cogmech",
    "label": "Thinking words",
    "body": [
     0.301,
     0.0238
    ],
    "title": [
     0.0562,
     0.0149
    ]
   }
  ]
 },
 "dimensions": {
  "body": {
   "posts": 9976,
   "sources": 125,
   "features": 77,
   "stable": 8,
   "stable_share": 0.43,
   "above_null": 18,
   "components": [
    {
     "pc": "PC1",
     "name": "Written prose vs bare links",
     "note": "A format axis rather than a style: posts made of sentences against posts reduced to a link.",
     "variance": 0.205,
     "loadings": [
      [
       "frac_stopwords",
       0.93
      ],
      [
       "frac_special",
       -0.88
      ],
      [
       "avg_word_len",
       -0.84
      ],
      [
       "liwc_verbs",
       0.82
      ],
      [
       "liwc_cogmech",
       0.81
      ],
      [
       "liwc_body",
       -0.78
      ]
     ]
    },
    {
     "pc": "PC2",
     "name": "Verbal aggression and profanity",
     "note": "Abusive rants at one end, calm link-sharing or analytical commentary at the other.",
     "variance": 0.051,
     "loadings": [
      [
       "liwc_anger",
       0.73
      ],
      [
       "liwc_negemo",
       0.73
      ],
      [
       "liwc_swear",
       0.7
      ],
      [
       "liwc_sexual",
       0.58
      ],
      [
       "vader_neg",
       0.56
      ],
      [
       "liwc_affect",
       0.53
      ]
     ]
    },
    {
     "pc": "PC3",
     "name": "Long run-on sentences",
     "note": "Long, barely punctuated rants against short, choppy sentences.",
     "variance": 0.04,
     "loadings": [
      [
       "avg_chars_per_sentence",
       0.68
      ],
      [
       "avg_words_per_sentence",
       0.66
      ],
      [
       "readability_ari",
       0.5
      ],
      [
       "vader_compound",
       -0.42
      ],
      [
       "vader_neg",
       0.39
      ],
      [
       "liwc_negemo",
       0.37
      ]
     ]
    },
    {
     "pc": "PC4",
     "name": "Positive tone",
     "note": "Read from the loadings only; the posts at both ends still have to be read.",
     "variance": 0.032,
     "loadings": [
      [
       "liwc_posemo",
       0.62
      ],
      [
       "vader_pos",
       0.56
      ],
      [
       "liwc_affect",
       0.46
      ],
      [
       "vader_compound",
       0.38
      ],
      [
       "liwc_shehe",
       -0.32
      ],
      [
       "liwc_ppron",
       -0.3
      ]
     ]
    }
   ]
  },
  "title": {
   "posts": 47165,
   "sources": 323,
   "features": 68,
   "stable": 11,
   "stable_share": 0.47,
   "above_null": 25,
   "components": [
    {
     "pc": "PC1",
     "name": "Long descriptive titles vs short exclamations",
     "note": "At the low end: one- to three-word profane exclamations (anger and negative emotion load at −0.56 and −0.60).",
     "variance": null,
     "loadings": [
      [
       "n_unique_stopwords",
       0.91
      ],
      [
       "n_words",
       0.85
      ],
      [
       "liwc_funct",
       0.81
      ],
      [
       "frac_stopwords",
       0.79
      ],
      [
       "n_long_sentences",
       0.67
      ],
      [
       "frac_whitespace",
       0.66
      ]
     ]
    },
    {
     "pc": "PC2",
     "name": "Stretched meme-words vs short verb-based profanity",
     "note": "Long, stretched words at one end; short insults built on a verb and a pronoun at the other.",
     "variance": null,
     "loadings": [
      [
       "readability_ari",
       0.71
      ],
      [
       "avg_word_len",
       0.62
      ],
      [
       "frac_alpha",
       0.58
      ],
      [
       "n_long_words",
       0.53
      ],
      [
       "liwc_verbs",
       -0.53
      ],
      [
       "avg_chars_per_sentence",
       0.5
      ]
     ]
    },
    {
     "pc": "PC3",
     "name": "Concrete vs explanatory phrasing",
     "note": "Words about space and relations against words about thinking and causes.",
     "variance": null,
     "loadings": [
      [
       "liwc_relativ",
       0.59
      ],
      [
       "liwc_space",
       0.54
      ],
      [
       "liwc_cogmech",
       -0.51
      ],
      [
       "liwc_prep",
       0.49
      ],
      [
       "avg_word_len",
       -0.45
      ],
      [
       "frac_alpha",
       -0.39
      ]
     ]
    },
    {
     "pc": "PC4",
     "name": "Positive or ironic tone",
     "note": "Read from the loadings only; the posts at both ends still have to be read.",
     "variance": null,
     "loadings": [
      [
       "vader_pos",
       0.86
      ],
      [
       "vader_compound",
       0.77
      ],
      [
       "liwc_posemo",
       0.77
      ],
      [
       "liwc_affect",
       0.42
      ],
      [
       "vader_neg",
       -0.42
      ],
      [
       "liwc_achiev",
       0.26
      ]
     ]
    }
   ]
  }
 },
 "feature_labels": {
  "frac_stopwords": "Stopwords",
  "frac_special": "Special characters",
  "avg_word_len": "Word length",
  "liwc_verbs": "Verbs",
  "liwc_cogmech": "Thinking words",
  "liwc_body": "Body words",
  "liwc_anger": "Anger",
  "liwc_negemo": "Negative emotion",
  "liwc_swear": "Swear words",
  "liwc_sexual": "Sexual words",
  "vader_neg": "Negative sentiment (VADER)",
  "liwc_affect": "Emotion words",
  "avg_chars_per_sentence": "Characters per sentence",
  "avg_words_per_sentence": "Words per sentence",
  "readability_ari": "Readability index",
  "vader_compound": "Overall sentiment (VADER)",
  "liwc_posemo": "Positive emotion",
  "vader_pos": "Positive sentiment (VADER)",
  "liwc_shehe": "She / he",
  "liwc_ppron": "Personal pronouns",
  "n_unique_stopwords": "Distinct stopwords",
  "n_words": "Words",
  "liwc_funct": "Function words",
  "n_long_sentences": "Long sentences",
  "frac_whitespace": "Whitespace",
  "frac_alpha": "Letters",
  "n_long_words": "Long words",
  "liwc_relativ": "Relativity words",
  "liwc_space": "Space words",
  "liwc_prep": "Prepositions",
  "liwc_achiev": "Achievement words"
 },
 "silhouette": {
  "k": [
   2,
   3,
   4,
   5,
   6,
   7,
   8,
   9,
   10
  ],
  "body": {
   "observed": [
    0.306,
    0.1633,
    0.1678,
    0.1457,
    0.1293,
    0.1301,
    0.1305,
    0.1252,
    0.1164
   ],
   "reference": [
    0.24,
    0.1581,
    0.1383,
    0.1129,
    0.1073,
    0.1049,
    0.1023,
    0.0956,
    0.0952
   ],
   "ari": 0.9833,
   "split": 0.2706
  },
  "title": {
   "observed": [
    0.1878,
    0.0917,
    0.0907,
    0.0797,
    0.0815,
    0.0817,
    0.078,
    0.0756,
    0.0773
   ],
   "reference": [
    0.1423,
    0.0997,
    0.0878,
    0.0817,
    0.0737,
    0.0702,
    0.0678,
    0.0642,
    0.0646
   ],
   "ari": 0.9925,
   "split": 0.3031
  }
 },
 "shift": {"body": [{"label": "Anger words", "shift": 0.4, "lo": 0.31, "hi": 0.52}, {"label": "Negative emotion words", "shift": 0.38, "lo": 0.29, "hi": 0.48}, {"label": "Negative sentiment (VADER)", "shift": 0.31, "lo": 0.24, "hi": 0.39}, {"label": "Overall sentiment (VADER)", "shift": -0.29, "lo": -0.36, "hi": -0.24}, {"label": "Swear words", "shift": 0.22, "lo": 0.1, "hi": 0.38}, {"label": "Sexual words", "shift": 0.2, "lo": 0.12, "hi": 0.29}, {"label": "Emotion words", "shift": 0.19, "lo": 0.14, "hi": 0.24}, {"label": "Death words", "shift": 0.13, "lo": 0.09, "hi": 0.18}, {"label": "Social words", "shift": 0.1, "lo": 0.08, "hi": 0.13}, {"label": "Words about people", "shift": 0.1, "lo": 0.07, "hi": 0.14}, {"label": "Anxiety words", "shift": 0.09, "lo": 0.06, "hi": 0.12}, {"label": "She / he", "shift": 0.09, "lo": 0.05, "hi": 0.13}, {"label": "Biological words", "shift": 0.09, "lo": 0.04, "hi": 0.14}, {"label": "Sadness words", "shift": 0.09, "lo": 0.06, "hi": 0.12}, {"label": "Positive sentiment (VADER)", "shift": -0.07, "lo": -0.09, "hi": -0.05}], "title": [{"label": "Anger words", "shift": 1.88, "lo": 1.71, "hi": 2.11}, {"label": "Negative emotion words", "shift": 1.71, "lo": 1.59, "hi": 1.86}, {"label": "Negative sentiment (VADER)", "shift": 1.37, "lo": 1.3, "hi": 1.46}, {"label": "Overall sentiment (VADER)", "shift": -1.18, "lo": -1.21, "hi": -1.16}, {"label": "Swear words", "shift": 1.0, "lo": 0.75, "hi": 1.35}, {"label": "Emotion words", "shift": 0.91, "lo": 0.84, "hi": 0.99}, {"label": "Length (words)", "shift": 0.59, "lo": 0.57, "hi": 0.63}, {"label": "Distinct stopwords", "shift": 0.47, "lo": 0.45, "hi": 0.5}, {"label": "Biological words", "shift": 0.44, "lo": 0.37, "hi": 0.54}, {"label": "Long words", "shift": 0.44, "lo": 0.42, "hi": 0.46}, {"label": "Long sentences", "shift": 0.4, "lo": 0.38, "hi": 0.43}, {"label": "Characters per sentence", "shift": 0.37, "lo": 0.33, "hi": 0.41}, {"label": "Sexual words", "shift": 0.37, "lo": 0.3, "hi": 0.46}, {"label": "Sadness words", "shift": 0.34, "lo": 0.3, "hi": 0.4}, {"label": "Body words", "shift": 0.34, "lo": 0.27, "hi": 0.44}]},
 "smd": {"rows": [{"id": "vader_neg", "label": "Negative sentiment (VADER)", "smd": 1.18}, {"id": "liwc_negemo", "label": "Negative emotion words", "smd": 1.14}, {"id": "liwc_anger", "label": "Anger words", "smd": 0.96}, {"id": "vader_compound", "label": "Overall sentiment (VADER)", "smd": -0.92}, {"id": "liwc_affect", "label": "Emotion words", "smd": 0.83}, {"id": "liwc_swear", "label": "Swear words", "smd": 0.51}, {"id": "frac_special", "label": "Special characters", "smd": -0.41}, {"id": "frac_stopwords", "label": "Stopwords", "smd": 0.39}, {"id": "liwc_bio", "label": "Biological words", "smd": 0.39}, {"id": "frac_alpha", "label": "Letters", "smd": 0.39}, {"id": "liwc_funct", "label": "Function words", "smd": 0.36}, {"id": "liwc_sexual", "label": "Sexual words", "smd": 0.34}, {"id": "frac_digits", "label": "Digits", "smd": -0.33}, {"id": "liwc_social", "label": "Social words", "smd": 0.32}, {"id": "liwc_present", "label": "Present tense", "smd": 0.32}]}
};
