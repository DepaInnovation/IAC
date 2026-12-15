/**
 * Constellation Art Renderer (Authentic Stellarium Western Illustrations by Johan Meuris)
 * - Strips dark rectangular background on load via luminance alpha-keying (zero box edges)
 * - Aligns artwork directly to actual star positions using Stellarium anchor coordinates
 */
(function () {
  const SLUG_MAP = {
    'Ursa Major (Big Dipper)': 'ursa-major',
    'Ursa Minor (Polaris)': 'ursa-minor',
    'Cassiopeia': 'cassiopeia',
    'Cygnus (Northern Cross)': 'cygnus',
    'Pegasus': 'pegasus',
    'Aquila': 'aquila',
    'Taurus': 'taurus',
    'Gemini': 'gemini',
    'Orion': 'orion',
    'Canis Major (Sirius)': 'canis-major',
    'Leo': 'leo',
    'Virgo': 'virgo',
    'Sagittarius (The Teapot)': 'sagittarius',
    'Scorpius': 'scorpius',
    'Aries': 'aries',
    'Libra': 'libra',
    'Cancer': 'cancer',
    'Capricornus': 'capricornus',
    'Aquarius': 'aquarius',
    'Pisces': 'pisces'
  };

  const STAR_ANCHORS = {
  "Ursa Major (Big Dipper)": [
    {
      "id": "alkaid",
      "nx": 0.0508,
      "ny": 0.1465
    },
    {
      "id": "mizar",
      "nx": 0.1961,
      "ny": 0.1793
    },
    {
      "id": "alioth",
      "nx": 0.264,
      "ny": 0.2515
    },
    {
      "id": "megrez",
      "nx": 0.3495,
      "ny": 0.3303
    },
    {
      "id": "dubhe",
      "nx": 0.5407,
      "ny": 0.3892
    },
    {
      "id": "merak",
      "nx": 0.4928,
      "ny": 0.4766
    },
    {
      "id": "phecda",
      "nx": 0.3497,
      "ny": 0.4199
    },
    {
      "id": "hip_57399",
      "nx": 0.2964,
      "ny": 0.5175
    },
    {
      "id": "hip_54539",
      "nx": 0.3583,
      "ny": 0.645
    },
    {
      "id": "hip_50372",
      "nx": 0.5039,
      "ny": 0.7695
    },
    {
      "id": "hip_50801",
      "nx": 0.4768,
      "ny": 0.7851
    },
    {
      "id": "hip_48402",
      "nx": 0.6465,
      "ny": 0.6081
    },
    {
      "id": "hip_46853",
      "nx": 0.689,
      "ny": 0.6715
    },
    {
      "id": "hip_44471",
      "nx": 0.7668,
      "ny": 0.7851
    },
    {
      "id": "hip_44127",
      "nx": 0.7837,
      "ny": 0.7714
    },
    {
      "id": "hip_48319",
      "nx": 0.6763,
      "ny": 0.5195
    },
    {
      "id": "hip_41704",
      "nx": 0.8828,
      "ny": 0.5313
    },
    {
      "id": "hip_46733",
      "nx": 0.7405,
      "ny": 0.4594
    }
  ],
  "Ursa Minor (Polaris)": [
    {
      "id": "polaris",
      "nx": 0.0586,
      "ny": 0.0781
    },
    {
      "id": "hip_85822",
      "nx": 0.0951,
      "ny": 0.2884
    },
    {
      "id": "hip_82080",
      "nx": 0.1908,
      "ny": 0.5188
    },
    {
      "id": "hip_77055",
      "nx": 0.4107,
      "ny": 0.6731
    },
    {
      "id": "hip_79822",
      "nx": 0.3633,
      "ny": 0.8164
    },
    {
      "id": "pherkad",
      "nx": 0.6542,
      "ny": 0.9
    },
    {
      "id": "kochab",
      "nx": 0.6677,
      "ny": 0.7275
    }
  ],
  "Cassiopeia": [
    {
      "id": "segin",
      "nx": 0.7617,
      "ny": 0.6562
    },
    {
      "id": "ruchbah",
      "nx": 0.614,
      "ny": 0.4706
    },
    {
      "id": "gamma_cas",
      "nx": 0.4402,
      "ny": 0.4999
    },
    {
      "id": "hip_3179",
      "nx": 0.3184,
      "ny": 0.3047
    },
    {
      "id": "caph",
      "nx": 0.1426,
      "ny": 0.4746
    }
  ],
  "Cygnus (Northern Cross)": [
    {
      "id": "hip_94779",
      "nx": 0.9258,
      "ny": 0.0898
    },
    {
      "id": "hip_95853",
      "nx": 0.8701,
      "ny": 0.1497
    },
    {
      "id": "hip_97165",
      "nx": 0.8022,
      "ny": 0.3616
    },
    {
      "id": "sadr",
      "nx": 0.5943,
      "ny": 0.5005
    },
    {
      "id": "deneb",
      "nx": 0.5033,
      "ny": 0.3341
    },
    {
      "id": "hip_102488",
      "nx": 0.4327,
      "ny": 0.6705
    },
    {
      "id": "hip_104732",
      "nx": 0.2413,
      "ny": 0.7521
    },
    {
      "id": "hip_107310",
      "nx": 0.0137,
      "ny": 0.7461
    },
    {
      "id": "hip_98110",
      "nx": 0.7411,
      "ny": 0.6661
    },
    {
      "id": "albireo",
      "nx": 0.9121,
      "ny": 0.8848
    }
  ],
  "Pegasus": [
    {
      "id": "algenib",
      "nx": 0.7988,
      "ny": 0.6816
    },
    {
      "id": "markab",
      "nx": 0.5498,
      "ny": 0.4297
    },
    {
      "id": "scheat",
      "nx": 0.3496,
      "ny": 0.6241
    },
    {
      "id": "hip_112158",
      "nx": 0.2489,
      "ny": 0.595
    },
    {
      "id": "hip_109352",
      "nx": 0.0892,
      "ny": 0.5506
    },
    {
      "id": "hip_112748",
      "nx": 0.357,
      "ny": 0.5269
    },
    {
      "id": "hip_112440",
      "nx": 0.3605,
      "ny": 0.5
    },
    {
      "id": "hip_109176",
      "nx": 0.1943,
      "ny": 0.412
    },
    {
      "id": "hip_107354",
      "nx": 0.1044,
      "ny": 0.3546
    },
    {
      "id": "hip_112447",
      "nx": 0.5299,
      "ny": 0.3227
    },
    {
      "id": "hip_112029",
      "nx": 0.5306,
      "ny": 0.2842
    },
    {
      "id": "hip_109427",
      "nx": 0.479,
      "ny": 0.1033
    },
    {
      "id": "hip_107315",
      "nx": 0.3203,
      "ny": 0.0801
    },
    {
      "id": "alpheratz",
      "nx": 0.5346,
      "ny": 0.867
    }
  ],
  "Aquila": [
    {
      "id": "alshain",
      "nx": 0.2848,
      "ny": 0.5196
    },
    {
      "id": "altair",
      "nx": 0.3184,
      "ny": 0.4531
    },
    {
      "id": "hip_97278",
      "nx": 0.3536,
      "ny": 0.4053
    },
    {
      "id": "hip_95501",
      "nx": 0.5681,
      "ny": 0.5827
    },
    {
      "id": "tarazed",
      "nx": 0.3288,
      "ny": 0.6573
    },
    {
      "id": "hip_99473",
      "nx": 0.1571,
      "ny": 0.7204
    },
    {
      "id": "hip_93747",
      "nx": 0.7057,
      "ny": 0.2922
    },
    {
      "id": "hip_93244",
      "nx": 0.752,
      "ny": 0.2559
    },
    {
      "id": "hip_93805",
      "nx": 0.7754,
      "ny": 0.7754
    }
  ],
  "Taurus": [
    {
      "id": "elnath",
      "nx": 0.2005,
      "ny": 0.007
    },
    {
      "id": "hip_21881",
      "nx": 0.4023,
      "ny": 0.2901
    },
    {
      "id": "hip_20889",
      "nx": 0.4471,
      "ny": 0.4271
    },
    {
      "id": "aldebaran",
      "nx": 0.3716,
      "ny": 0.483
    },
    {
      "id": "tianguan",
      "nx": 0.0254,
      "ny": 0.1797
    },
    {
      "id": "hip_20205",
      "nx": 0.4671,
      "ny": 0.5456
    },
    {
      "id": "hip_20455",
      "nx": 0.4664,
      "ny": 0.4854
    },
    {
      "id": "hip_18724",
      "nx": 0.5623,
      "ny": 0.6763
    },
    {
      "id": "hip_15900",
      "nx": 0.7793,
      "ny": 0.8555
    },
    {
      "id": "hip_20894",
      "nx": 0.4119,
      "ny": 0.5181
    },
    {
      "id": "hip_20648",
      "nx": 0.454,
      "ny": 0.4689
    },
    {
      "id": "hip_17847",
      "nx": 0.7461,
      "ny": 0.375
    }
  ],
  "Gemini": [
    {
      "id": "alhena",
      "nx": 0.5731,
      "ny": 0.8573
    },
    {
      "id": "hip_34088",
      "nx": 0.3734,
      "ny": 0.6094
    },
    {
      "id": "wasat",
      "nx": 0.2436,
      "ny": 0.5014
    },
    {
      "id": "hip_35350",
      "nx": 0.1856,
      "ny": 0.7333
    },
    {
      "id": "alzirr",
      "nx": 0.457,
      "ny": 0.9844
    },
    {
      "id": "hip_36962",
      "nx": 0.1721,
      "ny": 0.2433
    },
    {
      "id": "hip_37740",
      "nx": 0.0547,
      "ny": 0.3164
    },
    {
      "id": "pollux",
      "nx": 0.1055,
      "ny": 0.161
    },
    {
      "id": "hip_36046",
      "nx": 0.2772,
      "ny": 0.2407
    },
    {
      "id": "hip_34693",
      "nx": 0.4411,
      "ny": 0.1834
    },
    {
      "id": "castor",
      "nx": 0.2621,
      "ny": 0.0361
    },
    {
      "id": "hip_33018",
      "nx": 0.6502,
      "ny": 0.0734
    },
    {
      "id": "mebsuta",
      "nx": 0.6175,
      "ny": 0.4749
    },
    {
      "id": "hip_30883",
      "nx": 0.7008,
      "ny": 0.7192
    },
    {
      "id": "hip_30343",
      "nx": 0.7833,
      "ny": 0.6361
    },
    {
      "id": "hip_29655",
      "nx": 0.8607,
      "ny": 0.6545
    },
    {
      "id": "hip_28734",
      "nx": 0.9727,
      "ny": 0.6445
    }
  ],
  "Orion": [
    {
      "id": "alnitak",
      "nx": 0.5715,
      "ny": 0.6571
    },
    {
      "id": "alnilam",
      "nx": 0.595,
      "ny": 0.6158
    },
    {
      "id": "mintaka",
      "nx": 0.6132,
      "ny": 0.5711
    },
    {
      "id": "hip_28691",
      "nx": 0.0547,
      "ny": 0.0734
    },
    {
      "id": "hip_29426",
      "nx": 0.0758,
      "ny": 0.2805
    },
    {
      "id": "hip_29038",
      "nx": 0.1015,
      "ny": 0.2466
    },
    {
      "id": "hip_27913",
      "nx": 0.1152,
      "ny": 0.0215
    },
    {
      "id": "hip_28614",
      "nx": 0.2224,
      "ny": 0.3871
    },
    {
      "id": "betelgeuse",
      "nx": 0.3134,
      "ny": 0.428
    },
    {
      "id": "saiph",
      "nx": 0.6426,
      "ny": 0.9316
    },
    {
      "id": "rigel",
      "nx": 0.8794,
      "ny": 0.7477
    },
    {
      "id": "bellatrix",
      "nx": 0.5608,
      "ny": 0.3415
    },
    {
      "id": "meissa",
      "nx": 0.4279,
      "ny": 0.2725
    },
    {
      "id": "hip_22449",
      "nx": 0.8223,
      "ny": 0.1777
    },
    {
      "id": "hip_22549",
      "nx": 0.8341,
      "ny": 0.2248
    },
    {
      "id": "hip_22730",
      "nx": 0.8682,
      "ny": 0.3283
    },
    {
      "id": "hip_23123",
      "nx": 0.8406,
      "ny": 0.374
    },
    {
      "id": "hip_22509",
      "nx": 0.7841,
      "ny": 0.1219
    },
    {
      "id": "hip_22845",
      "nx": 0.7304,
      "ny": 0.102
    }
  ],
  "Canis Major (Sirius)": [
    {
      "id": "hip_33160",
      "nx": 0.627,
      "ny": 0.0469
    },
    {
      "id": "hip_34045",
      "nx": 0.4635,
      "ny": 0.1629
    },
    {
      "id": "hip_33347",
      "nx": 0.5177,
      "ny": 0.2566
    },
    {
      "id": "sirius",
      "nx": 0.636,
      "ny": 0.2897
    },
    {
      "id": "hip_33977",
      "nx": 0.3333,
      "ny": 0.518
    },
    {
      "id": "wezen",
      "nx": 0.2389,
      "ny": 0.6069
    },
    {
      "id": "hip_35037",
      "nx": 0.1705,
      "ny": 0.5998
    },
    {
      "id": "aludra",
      "nx": 0.041,
      "ny": 0.6777
    },
    {
      "id": "adhara",
      "nx": 0.2887,
      "ny": 0.7542
    },
    {
      "id": "hip_33856",
      "nx": 0.2772,
      "ny": 0.6981
    },
    {
      "id": "hip_33152",
      "nx": 0.414,
      "ny": 0.5683
    },
    {
      "id": "hip_31592",
      "nx": 0.6745,
      "ny": 0.435
    },
    {
      "id": "hip_31416",
      "nx": 0.6208,
      "ny": 0.5978
    },
    {
      "id": "mirzam",
      "nx": 0.8403,
      "ny": 0.4448
    },
    {
      "id": "hip_30122",
      "nx": 0.6211,
      "ny": 0.9609
    }
  ],
  "Leo": [
    {
      "id": "denebola",
      "nx": 0.1348,
      "ny": 0.8027
    },
    {
      "id": "chertan",
      "nx": 0.3264,
      "ny": 0.6205
    },
    {
      "id": "regulus",
      "nx": 0.748,
      "ny": 0.3633
    },
    {
      "id": "hip_49583",
      "nx": 0.6596,
      "ny": 0.281
    },
    {
      "id": "algieba",
      "nx": 0.5352,
      "ny": 0.2922
    },
    {
      "id": "zosma",
      "nx": 0.2364,
      "ny": 0.5289
    },
    {
      "id": "hip_50335",
      "nx": 0.4827,
      "ny": 0.2181
    },
    {
      "id": "rasalas",
      "nx": 0.5475,
      "ny": 0.0611
    },
    {
      "id": "hip_47908",
      "nx": 0.627,
      "ny": 0.0625
    }
  ],
  "Virgo": [
    {
      "id": "hip_57380",
      "nx": 0.8867,
      "ny": 0.1113
    },
    {
      "id": "hip_60030",
      "nx": 0.8247,
      "ny": 0.3615
    },
    {
      "id": "porrima",
      "nx": 0.7287,
      "ny": 0.4436
    },
    {
      "id": "spica",
      "nx": 0.6602,
      "ny": 0.7461
    },
    {
      "id": "hip_69427",
      "nx": 0.4428,
      "ny": 0.877
    },
    {
      "id": "hip_69701",
      "nx": 0.3736,
      "ny": 0.8079
    },
    {
      "id": "hip_71957",
      "nx": 0.2435,
      "ny": 0.8925
    },
    {
      "id": "heze",
      "nx": 0.4876,
      "ny": 0.5843
    },
    {
      "id": "hip_68520",
      "nx": 0.3424,
      "ny": 0.626
    },
    {
      "id": "hip_72220",
      "nx": 0.127,
      "ny": 0.7598
    },
    {
      "id": "hip_63090",
      "nx": 0.6073,
      "ny": 0.3981
    },
    {
      "id": "vindemiatrix",
      "nx": 0.4836,
      "ny": 0.2799
    }
  ],
  "Sagittarius (The Teapot)": [
    {
      "id": "kaus_med",
      "nx": 0.7719,
      "ny": 0.3368
    },
    {
      "id": "kaus_bor",
      "nx": 0.673,
      "ny": 0.2197
    },
    {
      "id": "hip_89642",
      "nx": 0.8716,
      "ny": 0.5435
    },
    {
      "id": "kaus_aust",
      "nx": 0.8026,
      "ny": 0.4847
    },
    {
      "id": "alnasl",
      "nx": 0.8826,
      "ny": 0.3189
    },
    {
      "id": "hip_87072",
      "nx": 0.9883,
      "ny": 0.1953
    },
    {
      "id": "ascella",
      "nx": 0.4975,
      "ny": 0.4537
    },
    {
      "id": "hip_92041",
      "nx": 0.5708,
      "ny": 0.3173
    },
    {
      "id": "hip_89341",
      "nx": 0.7258,
      "ny": 0.044
    },
    {
      "id": "hip_93864",
      "nx": 0.4379,
      "ny": 0.4022
    },
    {
      "id": "nunki",
      "nx": 0.4967,
      "ny": 0.3252
    },
    {
      "id": "hip_93085",
      "nx": 0.4083,
      "ny": 0.1773
    },
    {
      "id": "hip_93683",
      "nx": 0.3683,
      "ny": 0.2191
    },
    {
      "id": "hip_94820",
      "nx": 0.2343,
      "ny": 0.1793
    },
    {
      "id": "hip_95168",
      "nx": 0.1875,
      "ny": 0.1602
    },
    {
      "id": "hip_96406",
      "nx": 0.198,
      "ny": 0.4161
    },
    {
      "id": "hip_98688",
      "nx": 0.0712,
      "ny": 0.6063
    },
    {
      "id": "hip_98412",
      "nx": 0.2291,
      "ny": 0.8086
    },
    {
      "id": "hip_98032",
      "nx": 0.3761,
      "ny": 0.9814
    },
    {
      "id": "hip_95347",
      "nx": 0.5283,
      "ny": 0.8361
    },
    {
      "id": "hip_95294",
      "nx": 0.5996,
      "ny": 0.9609
    }
  ],
  "Scorpius": [
    {
      "id": "shaula",
      "nx": 0.1211,
      "ny": 0.7129
    },
    {
      "id": "hip_86670",
      "nx": 0.0612,
      "ny": 0.7946
    },
    {
      "id": "hip_87073",
      "nx": 0.0281,
      "ny": 0.8423
    },
    {
      "id": "sargas",
      "nx": 0.1185,
      "ny": 0.9447
    },
    {
      "id": "hip_84143",
      "nx": 0.2996,
      "ny": 0.9391
    },
    {
      "id": "hip_82671",
      "nx": 0.428,
      "ny": 0.9024
    },
    {
      "id": "hip_82514",
      "nx": 0.4425,
      "ny": 0.7363
    },
    {
      "id": "hip_82396",
      "nx": 0.4553,
      "ny": 0.5936
    },
    {
      "id": "hip_81266",
      "nx": 0.5762,
      "ny": 0.3667
    },
    {
      "id": "antares",
      "nx": 0.6347,
      "ny": 0.3013
    },
    {
      "id": "dschubba",
      "nx": 0.9081,
      "ny": 0.174
    },
    {
      "id": "hip_78265",
      "nx": 0.9047,
      "ny": 0.3128
    },
    {
      "id": "hip_78820",
      "nx": 0.873,
      "ny": 0.0566
    }
  ],
  "Aries": [
    {
      "id": "hip_13209",
      "nx": 0.0469,
      "ny": 0.5078
    },
    {
      "id": "hamal",
      "nx": 0.5299,
      "ny": 0.2026
    },
    {
      "id": "sheratan",
      "nx": 0.7418,
      "ny": 0.1496
    },
    {
      "id": "mesarthim",
      "nx": 0.8203,
      "ny": 0.1836
    }
  ],
  "Libra": [
    {
      "id": "hip_77853",
      "nx": 0.2266,
      "ny": 0.6641
    },
    {
      "id": "hip_76333",
      "nx": 0.2594,
      "ny": 0.4329
    },
    {
      "id": "zubeneschamali",
      "nx": 0.1602,
      "ny": 0.1055
    },
    {
      "id": "zubenelgenubi",
      "nx": 0.5978,
      "ny": 0.0345
    },
    {
      "id": "brachium",
      "nx": 0.875,
      "ny": 0.418
    }
  ],
  "Cancer": [
    {
      "id": "hip_43103",
      "nx": 0.6427,
      "ny": 0.1529
    },
    {
      "id": "asellus_borealis",
      "nx": 0.48,
      "ny": 0.4219
    },
    {
      "id": "hip_40843",
      "nx": 0.8047,
      "ny": 0.3555
    },
    {
      "id": "asellus_australis",
      "nx": 0.3853,
      "ny": 0.5244
    },
    {
      "id": "hip_40526",
      "nx": 0.3945,
      "ny": 0.9961
    },
    {
      "id": "acubens",
      "nx": 0.1133,
      "ny": 0.6484
    }
  ],
  "Capricornus": [
    {
      "id": "algedi",
      "nx": 0.7871,
      "ny": 0.0137
    },
    {
      "id": "dabih",
      "nx": 0.8239,
      "ny": 0.1314
    },
    {
      "id": "hip_104139",
      "nx": 0.4569,
      "ny": 0.5667
    },
    {
      "id": "hip_105515",
      "nx": 0.2891,
      "ny": 0.6771
    },
    {
      "id": "nashira",
      "nx": 0.1142,
      "ny": 0.8143
    },
    {
      "id": "deneb_algedi",
      "nx": 0.0293,
      "ny": 0.8516
    },
    {
      "id": "hip_105881",
      "nx": 0.4344,
      "ny": 0.931
    },
    {
      "id": "hip_102485",
      "nx": 0.899,
      "ny": 0.7474
    },
    {
      "id": "hip_102978",
      "nx": 0.8984,
      "ny": 0.8555
    }
  ],
  "Aquarius": [
    {
      "id": "sadalsuud",
      "nx": 0.6077,
      "ny": 0.1741
    },
    {
      "id": "sadalmelik",
      "nx": 0.3496,
      "ny": 0.1914
    },
    {
      "id": "sadachbia",
      "nx": 0.2842,
      "ny": 0.2735
    },
    {
      "id": "hip_110960",
      "nx": 0.2249,
      "ny": 0.2722
    },
    {
      "id": "hip_111497",
      "nx": 0.1922,
      "ny": 0.2991
    },
    {
      "id": "hip_112961",
      "nx": 0.2232,
      "ny": 0.5197
    },
    {
      "id": "hip_114855",
      "nx": 0.1262,
      "ny": 0.6464
    },
    {
      "id": "hip_115438",
      "nx": 0.2812,
      "ny": 0.9062
    },
    {
      "id": "hip_110003",
      "nx": 0.4088,
      "ny": 0.3867
    },
    {
      "id": "hip_109139",
      "nx": 0.5542,
      "ny": 0.4728
    },
    {
      "id": "hip_111123",
      "nx": 0.3844,
      "ny": 0.4973
    },
    {
      "id": "hip_112716",
      "nx": 0.3363,
      "ny": 0.6299
    },
    {
      "id": "skat",
      "nx": 0.3477,
      "ny": 0.6958
    },
    {
      "id": "hip_114341",
      "nx": 0.3662,
      "ny": 0.869
    },
    {
      "id": "albali",
      "nx": 0.9082,
      "ny": 0.0957
    }
  ],
  "Pisces": [
    {
      "id": "hip_4889",
      "nx": 0.0469,
      "ny": 0.2031
    },
    {
      "id": "hip_5742",
      "nx": 0.116,
      "ny": 0.3757
    },
    {
      "id": "hip_6193",
      "nx": 0.0516,
      "ny": 0.3436
    },
    {
      "id": "alpherg",
      "nx": 0.1759,
      "ny": 0.604
    },
    {
      "id": "hip_8198",
      "nx": 0.2022,
      "ny": 0.7676
    },
    {
      "id": "alrescha",
      "nx": 0.2168,
      "ny": 0.9551
    },
    {
      "id": "hip_8833",
      "nx": 0.2507,
      "ny": 0.9127
    },
    {
      "id": "hip_7884",
      "nx": 0.273,
      "ny": 0.8217
    },
    {
      "id": "hip_7007",
      "nx": 0.3137,
      "ny": 0.7674
    },
    {
      "id": "hip_4906",
      "nx": 0.4056,
      "ny": 0.6364
    },
    {
      "id": "hip_3786",
      "nx": 0.4699,
      "ny": 0.5899
    },
    {
      "id": "hip_1645",
      "nx": 0.5775,
      "ny": 0.4756
    },
    {
      "id": "hip_118268",
      "nx": 0.6879,
      "ny": 0.4165
    },
    {
      "id": "hip_116771",
      "nx": 0.7926,
      "ny": 0.3596
    },
    {
      "id": "hip_116928",
      "nx": 0.8484,
      "ny": 0.4354
    },
    {
      "id": "hip_115738",
      "nx": 0.9286,
      "ny": 0.3814
    },
    {
      "id": "hip_114971",
      "nx": 0.9395,
      "ny": 0.3027
    },
    {
      "id": "hip_115830",
      "nx": 0.8339,
      "ny": 0.2959
    }
  ]
};

  const processedCache = new Map();

  function stripDarkBackground(img) {
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    const off = document.createElement('canvas');
    off.width = w;
    off.height = h;
    const octx = off.getContext('2d');
    octx.drawImage(img, 0, 0);
    const imgData = octx.getImageData(0, 0, w, h);
    const d = imgData.data;

    // Fade out near-black background pixels smoothly so no dark box ever appears
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i], g = d[i + 1], b = d[i + 2];
      const luma = 0.299 * r + 0.587 * g + 0.114 * b;
      if (luma <= 18) {
        d[i + 3] = 0;
      } else {
        const t = Math.min(1, (luma - 18) / 48);
        d[i + 3] = Math.round(t * t * 255);
      }
    }
    octx.putImageData(imgData, 0, 0);
    return off;
  }

  function resolveArtSrc(name, customArtUrl) {
    if (customArtUrl && typeof customArtUrl === 'string' && customArtUrl.trim()) {
      const url = customArtUrl.trim();
      const bp = (window.__IAC_ENV__ && window.__IAC_ENV__.basePath) ? window.__IAC_ENV__.basePath.replace(/\/+$/, '') : '';
      if (bp && url.startsWith('/assets/') && !url.startsWith(bp + '/')) return bp + url;
      return url;
    }
    const slug = SLUG_MAP[name];
    if (!slug) return '';
    const bp = (window.__IAC_ENV__ && window.__IAC_ENV__.basePath) ? window.__IAC_ENV__.basePath.replace(/\/+$/, '') : '';
    return `${bp}/assets/images/constellations/${slug}.webp`;
  }

  function getArtCanvas(name, customArtUrl) {
    const src = resolveArtSrc(name, customArtUrl);
    if (!src) return null;
    if (processedCache.has(src)) {
      const entry = processedCache.get(src);
      return entry.canvas;
    }
    const entry = { img: new Image(), canvas: null };
    if (/^https?:\/\//i.test(src)) {
      entry.img.crossOrigin = 'anonymous';
    }
    entry.img.onload = () => {
      try {
        entry.canvas = stripDarkBackground(entry.img);
      } catch (_) {
        // Fallback to raw image if external host does not send CORS headers
        entry.canvas = entry.img;
      }
    };
    entry.img.src = src;
    processedCache.set(src, entry);
    return null;
  }

  window.DEFAULT_CONSTELLATION_ANCHORS = STAR_ANCHORS;
  window.DEFAULT_CONSTELLATION_SLUGS = SLUG_MAP;

  // Preload & key all 20 built-in constellation art images in background
  Object.keys(SLUG_MAP).forEach((n) => getArtCanvas(n, ''));

  // Solve least-squares 2D similarity (uniform scale + rotation + translation)
  function solveSimilarity(pairs) {
    let sx = 0, sy = 0, dx = 0, dy = 0;
    const n = pairs.length;
    for (const p of pairs) {
      sx += p.qx; sy += p.qy;
      dx += p.px; dy += p.py;
    }
    sx /= n; sy /= n; dx /= n; dy /= n;

    let numA = 0, numB = 0, den = 0;
    for (const p of pairs) {
      const qx = p.qx - sx, qy = p.qy - sy;
      const px = p.px - dx, py = p.py - dy;
      numA += qx * px + qy * py;
      numB += qx * py - qy * px;
      den += qx * qx + qy * qy;
    }
    if (den < 1e-4) return null;
    const a = numA / den;
    const b = numB / den;
    const tx = dx - (a * sx - b * sy);
    const ty = dy - (b * sx + a * sy);
    return [a, b, -b, a, tx, ty];
  }

  // Solve least-squares 2D affine [a, b, c, d, tx, ty]: x' = a*x + c*y + tx, y' = b*x + d*y + ty
  function solveAffine(pairs) {
    if (pairs.length < 3) return null;
    let sxx = 0, sxy = 0, syy = 0, sx = 0, sy = 0;
    let rx = [0, 0, 0], ry = [0, 0, 0];
    const n = pairs.length;
    for (const p of pairs) {
      const x = p.qx, y = p.qy;
      sxx += x * x; sxy += x * y; syy += y * y; sx += x; sy += y;
      rx[0] += x * p.px; rx[1] += y * p.px; rx[2] += p.px;
      ry[0] += x * p.py; ry[1] += y * p.py; ry[2] += p.py;
    }
    const M = [
      [sxx, sxy, sx],
      [sxy, syy, sy],
      [sx,  sy,  n]
    ];
    function solve3(A, rhs) {
      const m = A.map((r, i) => [...r, rhs[i]]);
      for (let col = 0; col < 3; col++) {
        let piv = col;
        for (let r = col + 1; r < 3; r++) {
          if (Math.abs(m[r][col]) > Math.abs(m[piv][col])) piv = r;
        }
        if (Math.abs(m[piv][col]) < 1e-6) return null;
        [m[col], m[piv]] = [m[piv], m[col]];
        const div = m[col][col];
        for (let j = col; j < 4; j++) m[col][j] /= div;
        for (let r = 0; r < 3; r++) {
          if (r !== col) {
            const f = m[r][col];
            for (let j = col; j < 4; j++) m[r][j] -= f * m[col][j];
          }
        }
      }
      return [m[0][3], m[1][3], m[2][3]];
    }
    const solX = solve3(M, rx);
    const solY = solve3(M, ry);
    if (!solX || !solY) return null;
    const [a, c, tx] = solX;
    const [b, d, ty] = solY;
    const det = a * d - b * c;
    const scaleX = Math.hypot(a, b);
    const scaleY = Math.hypot(c, d);
    if (det <= 0 || scaleX < 1e-3 || scaleY < 1e-3) return null;
    const aspectRatio = scaleX / scaleY;
    const shear = Math.abs(det) / (scaleX * scaleY);
    if (aspectRatio < 0.55 || aspectRatio > 1.8 || shear < 0.45) return null;
    return [a, b, c, d, tx, ty];
  }

  window.getConstellationArtSpanRatio = function (name, customAnchors) {
    const anc = (Array.isArray(customAnchors) && customAnchors.length) ? customAnchors : STAR_ANCHORS[name];
    if (!anc || anc.length < 2) return 0.65;
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const a of anc) {
      if (a.nx < minX) minX = a.nx;
      if (a.nx > maxX) maxX = a.nx;
      if (a.ny < minY) minY = a.ny;
      if (a.ny > maxY) maxY = a.ny;
    }
    return Math.max(0.22, Math.min(0.95, Math.max(maxX - minX, maxY - minY)));
  };

  // Per-constellation manual art adjustments { dx, dy, scale, rot }
  const STORAGE_KEY = 'constellationArtOverrides_v1';
  const ART_OVERRIDES = (() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch (_) {
      return {};
    }
  })();

  function saveOverrides() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(ART_OVERRIDES));
    } catch (_) {}
  }

  window.getArtTransformOverride = function (name) {
    const raw = ART_OVERRIDES[name];
    if (!raw) return { dx: 0, dy: 0, scaleX: 1, scaleY: 1, rot: 0 };
    const sx = raw.scaleX !== undefined ? raw.scaleX : (raw.scale !== undefined ? raw.scale : 1);
    const sy = raw.scaleY !== undefined ? raw.scaleY : (raw.scale !== undefined ? raw.scale : 1);
    return { dx: raw.dx || 0, dy: raw.dy || 0, scaleX: sx, scaleY: sy, rot: raw.rot || 0 };
  };

  window.setArtTransformOverride = function (name, ov) {
    ART_OVERRIDES[name] = {
      dx: Number(ov.dx) || 0,
      dy: Number(ov.dy) || 0,
      scaleX: Number(ov.scaleX !== undefined ? ov.scaleX : ov.scale) || 1,
      scaleY: Number(ov.scaleY !== undefined ? ov.scaleY : ov.scale) || 1,
      rot: Number(ov.rot) || 0
    };
    saveOverrides();
  };

  window.resetArtTransformOverride = function (name) {
    delete ART_OVERRIDES[name];
    saveOverrides();
  };

  window.getAllArtTransformOverrides = function () {
    return JSON.parse(JSON.stringify(ART_OVERRIDES));
  };

  window._activeArtScreenBox = null;

  window.drawConstellationArt = function (ctx, c, getStarPos, alpha, camInfo) {
    if (alpha <= 0.01) return;
    const artCanvas = getArtCanvas(c.name, c.artUrl);
    if (!artCanvas) return;

    const w = artCanvas.width || artCanvas.naturalWidth;
    const h = artCanvas.height || artCanvas.naturalHeight;
    if (!w || !h) return;

    const anchors = (Array.isArray(c.artAnchors) && c.artAnchors.length)
      ? c.artAnchors
      : (STAR_ANCHORS[c.name] || []);
    const pairs = [];
    let sumX = 0, sumY = 0;
    for (const anc of anchors) {
      const star = c.stars.find(s => s.id === anc.id);
      if (star) {
        const sp = getStarPos(star);
        pairs.push({ qx: anc.nx * w, qy: anc.ny * h, px: sp.x, py: sp.y });
        sumX += sp.x;
        sumY += sp.y;
      }
    }

    const mat = solveAffine(pairs) || solveSimilarity(pairs);
    if (!mat) return;

    const ov = (c.artOverride && (c.artOverride.dx || c.artOverride.dy || c.artOverride.rot || c.artOverride.scaleX !== 1 || c.artOverride.scaleY !== 1))
      ? {
          dx: Number(c.artOverride.dx) || 0,
          dy: Number(c.artOverride.dy) || 0,
          scaleX: Number(c.artOverride.scaleX) || 1,
          scaleY: Number(c.artOverride.scaleY) || 1,
          rot: Number(c.artOverride.rot) || 0
        }
      : window.getArtTransformOverride(c.name);
    const pivotX = pairs.length ? sumX / pairs.length : 0;
    const pivotY = pairs.length ? sumY / pairs.length : 0;

    // Compute exact screen-space corners for direct on-image transform handles
    if (camInfo && camInfo.showHandles) {
      const rad = (ov.rot * Math.PI) / 180;
      const cosR = Math.cos(rad), sinR = Math.sin(rad);
      const mapPt = (ix, iy) => {
        // 1. Image -> base constellation space
        const bx = mat[0] * ix + mat[2] * iy + mat[4];
        const by = mat[1] * ix + mat[3] * iy + mat[5];
        // 2. Apply user override around pivot (supports X/Y stretch)
        const rx = (bx - pivotX) * ov.scaleX;
        const ry = (by - pivotY) * ov.scaleY;
        const ux = pivotX + ov.dx + (rx * cosR - ry * sinR);
        const uy = pivotY + ov.dy + (rx * sinR + ry * cosR);
        // 3. Apply camera zoom/pan to screen space
        return {
          x: ux * camInfo.scale + camInfo.tx,
          y: uy * camInfo.scale + camInfo.ty
        };
      };
      const tl = mapPt(0, 0);
      const tr = mapPt(w, 0);
      const br = mapPt(w, h);
      const bl = mapPt(0, h);
      const center = mapPt(w / 2, h / 2);
      const topMid = { x: (tl.x + tr.x) / 2, y: (tl.y + tr.y) / 2 };
      const rightMid = { x: (tr.x + br.x) / 2, y: (tr.y + br.y) / 2 };
      const bottomMid = { x: (br.x + bl.x) / 2, y: (br.y + bl.y) / 2 };
      const leftMid = { x: (bl.x + tl.x) / 2, y: (bl.y + tl.y) / 2 };
      // Unit outward normal from top edge
      const nx = topMid.x - center.x;
      const ny = topMid.y - center.y;
      const nLen = Math.max(1, Math.hypot(nx, ny));
      const rotHandle = {
        x: topMid.x + (nx / nLen) * 28,
        y: topMid.y + (ny / nLen) * 28
      };
      window._activeArtScreenBox = {
        corners: [tl, tr, br, bl],
        edges: [topMid, rightMid, bottomMid, leftMid],
        center,
        topMid,
        rotHandle
      };
    }

    ctx.save();
    ctx.globalAlpha = Math.min(1, alpha * 0.90);
    if (ov.dx !== 0 || ov.dy !== 0 || ov.scaleX !== 1 || ov.scaleY !== 1 || ov.rot !== 0) {
      ctx.translate(pivotX + ov.dx, pivotY + ov.dy);
      ctx.rotate((ov.rot * Math.PI) / 180);
      ctx.scale(ov.scaleX, ov.scaleY);
      ctx.translate(-pivotX, -pivotY);
    }
    ctx.transform(mat[0], mat[1], mat[2], mat[3], mat[4], mat[5]);
    ctx.drawImage(artCanvas, 0, 0);
    ctx.restore();
  };
})();
