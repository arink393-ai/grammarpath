/* Generated from EnglishCore; do not hand-edit. No user corpus or text exported. */
(function(root){const catalog={
  "engine" : "EnglishCore",
  "parityFixtures" : [
    {
      "corrected" : "I agree. She has information.",
      "natural" : "I agree. She has information.",
      "options" : {
        "context" : "general",
        "intent" : "neutral",
        "protectedTerms" : [

        ]
      },
      "suggestions" : [
        {
          "i" : 0,
          "j" : 10,
          "replacement" : "I agree",
          "requiresConfirmation" : false,
          "ruleID" : "agree"
        },
        {
          "i" : 12,
          "j" : 20,
          "replacement" : "She has",
          "requiresConfirmation" : false,
          "ruleID" : "has-singular"
        },
        {
          "i" : 21,
          "j" : 33,
          "replacement" : "information",
          "requiresConfirmation" : false,
          "ruleID" : "information"
        },
        {
          "i" : 0,
          "j" : 1,
          "replacement" : "I",
          "requiresConfirmation" : false,
          "ruleID" : "capital-i"
        }
      ],
      "text" : "i am agree. She have informations."
    },
    {
      "corrected" : "🐈 the cat and the dog",
      "natural" : "🐈 the cat and the dog",
      "options" : {
        "context" : "general",
        "intent" : "neutral",
        "protectedTerms" : [

        ]
      },
      "suggestions" : [
        {
          "i" : 3,
          "j" : 6,
          "replacement" : "the",
          "requiresConfirmation" : false,
          "ruleID" : "the"
        },
        {
          "i" : 15,
          "j" : 18,
          "replacement" : "the",
          "requiresConfirmation" : false,
          "ruleID" : "the"
        }
      ],
      "text" : "🐈 teh cat and teh dog"
    },
    {
      "corrected" : "He doesn't have an hour",
      "natural" : "He doesn't have an hour",
      "options" : {
        "context" : "general",
        "intent" : "neutral",
        "protectedTerms" : [

        ]
      },
      "suggestions" : [
        {
          "i" : 0,
          "j" : 8,
          "replacement" : "He doesn't",
          "requiresConfirmation" : false,
          "ruleID" : "doesnt"
        },
        {
          "i" : 14,
          "j" : 20,
          "replacement" : "an hour",
          "requiresConfirmation" : false,
          "ruleID" : "an-hour"
        }
      ],
      "text" : "He don't have a hour"
    },
    {
      "corrected" : "SHE HAS INFORMATION",
      "natural" : "SHE HAS INFORMATION",
      "options" : {
        "context" : "general",
        "intent" : "neutral",
        "protectedTerms" : [

        ]
      },
      "suggestions" : [
        {
          "i" : 0,
          "j" : 8,
          "replacement" : "SHE HAS",
          "requiresConfirmation" : false,
          "ruleID" : "has-singular"
        },
        {
          "i" : 9,
          "j" : 21,
          "replacement" : "INFORMATION",
          "requiresConfirmation" : false,
          "ruleID" : "information"
        }
      ],
      "text" : "SHE HAVE INFORMATIONS"
    },
    {
      "corrected" : "I might send 12 samples to Amy on 2026-12-03. She has 3.",
      "natural" : "I might send 12 samples to Amy on 2026-12-03. She has 3.",
      "options" : {
        "context" : "general",
        "intent" : "neutral",
        "protectedTerms" : [

        ]
      },
      "suggestions" : [
        {
          "i" : 46,
          "j" : 54,
          "replacement" : "She has",
          "requiresConfirmation" : false,
          "ruleID" : "has-singular"
        }
      ],
      "text" : "I might send 12 samples to Amy on 2026-12-03. She have 3."
    },
    {
      "corrected" : "`teh` https://example.com/teh teh@example.com the",
      "natural" : "`teh` https://example.com/teh teh@example.com the",
      "options" : {
        "context" : "general",
        "intent" : "neutral",
        "protectedTerms" : [

        ]
      },
      "suggestions" : [
        {
          "i" : 46,
          "j" : 49,
          "replacement" : "the",
          "requiresConfirmation" : false,
          "ruleID" : "the"
        }
      ],
      "text" : "`teh` https://example.com/teh teh@example.com teh"
    },
    {
      "corrected" : "open the light. Please tell me your advice.",
      "natural" : "turn on the light. Please let me know your advice.",
      "options" : {
        "context" : "general",
        "intent" : "neutral",
        "protectedTerms" : [

        ]
      },
      "suggestions" : [
        {
          "i" : 36,
          "j" : 43,
          "replacement" : "advice",
          "requiresConfirmation" : false,
          "ruleID" : "advice"
        },
        {
          "i" : 0,
          "j" : 14,
          "replacement" : "turn on the light",
          "requiresConfirmation" : false,
          "ruleID" : "light-on"
        },
        {
          "i" : 16,
          "j" : 30,
          "replacement" : "Please let me know",
          "requiresConfirmation" : false,
          "ruleID" : "let-me-know"
        }
      ],
      "text" : "open the light. Please tell me your advices."
    },
    {
      "corrected" : "very easy and very good",
      "natural" : "very easy and very good",
      "options" : {
        "context" : "chat",
        "intent" : "neutral",
        "protectedTerms" : [

        ]
      },
      "suggestions" : [
        {
          "i" : 14,
          "j" : 23,
          "replacement" : "excellent",
          "requiresConfirmation" : true,
          "ruleID" : "excellent"
        },
        {
          "i" : 0,
          "j" : 9,
          "replacement" : "a piece of cake",
          "requiresConfirmation" : false,
          "ruleID" : "piece-of-cake"
        }
      ],
      "text" : "very easy and very good"
    },
    {
      "corrected" : "very easy and very good",
      "natural" : "very easy and very good",
      "options" : {
        "context" : "academic",
        "intent" : "neutral",
        "protectedTerms" : [

        ]
      },
      "suggestions" : [
        {
          "i" : 14,
          "j" : 23,
          "replacement" : "excellent",
          "requiresConfirmation" : true,
          "ruleID" : "excellent"
        }
      ],
      "text" : "very easy and very good"
    },
    {
      "corrected" : "I think we should reply as soon as possible",
      "natural" : "I think we should reply as soon as possible",
      "options" : {
        "context" : "business",
        "intent" : "gentleFollowUp",
        "protectedTerms" : [

        ]
      },
      "suggestions" : [
        {
          "i" : 0,
          "j" : 7,
          "replacement" : "In my view",
          "requiresConfirmation" : false,
          "ruleID" : "in-my-view"
        },
        {
          "i" : 24,
          "j" : 43,
          "replacement" : "when you get a chance",
          "requiresConfirmation" : true,
          "ruleID" : "soften-urgency"
        }
      ],
      "text" : "I think we should reply as soon as possible"
    },
    {
      "corrected" : "Teh wrote advice",
      "natural" : "Teh wrote advice",
      "options" : {
        "context" : "general",
        "intent" : "neutral",
        "protectedTerms" : [
          "teh"
        ]
      },
      "suggestions" : [
        {
          "i" : 10,
          "j" : 17,
          "replacement" : "advice",
          "requiresConfirmation" : false,
          "ruleID" : "advice"
        }
      ],
      "text" : "Teh wrote advices"
    },
    {
      "corrected" : "I am agree",
      "natural" : "I am agree",
      "options" : {
        "context" : "general",
        "intent" : "neutral",
        "protectedTerms" : [
          "agree"
        ]
      },
      "suggestions" : [
        {
          "i" : 0,
          "j" : 1,
          "replacement" : "I",
          "requiresConfirmation" : false,
          "ruleID" : "capital-i"
        }
      ],
      "text" : "i am agree"
    },
    {
      "corrected" : "I think it is very easy",
      "natural" : "I think it is very easy",
      "options" : {
        "context" : "general",
        "intent" : "formal",
        "protectedTerms" : [

        ]
      },
      "suggestions" : [
        {
          "i" : 0,
          "j" : 7,
          "replacement" : "In my view",
          "requiresConfirmation" : false,
          "ruleID" : "in-my-view"
        },
        {
          "i" : 14,
          "j" : 23,
          "replacement" : "a piece of cake",
          "requiresConfirmation" : false,
          "ruleID" : "piece-of-cake"
        }
      ],
      "text" : "I think it is very easy"
    },
    {
      "corrected" : "I look forward to hearing from you. We have advice.",
      "natural" : "I look forward to hearing from you. We have advice.",
      "options" : {
        "context" : "general",
        "intent" : "neutral",
        "protectedTerms" : [

        ]
      },
      "suggestions" : [
        {
          "i" : 2,
          "j" : 22,
          "replacement" : "look forward to hearing",
          "requiresConfirmation" : false,
          "ruleID" : "look-forward"
        },
        {
          "i" : 33,
          "j" : 39,
          "replacement" : "We have",
          "requiresConfirmation" : false,
          "ruleID" : "have-plural"
        },
        {
          "i" : 40,
          "j" : 47,
          "replacement" : "advice",
          "requiresConfirmation" : false,
          "ruleID" : "advice"
        }
      ],
      "text" : "I look forward to hear from you. We has advices."
    }
  ],
  "rules" : [
    {
      "contexts" : [

      ],
      "explanation" : "中文說「我是同意的」，但英文 agree 本身就是動詞，不加 am。",
      "id" : "agree",
      "intents" : [

      ],
      "kind" : "grammar",
      "meaningWarning" : null,
      "pattern" : "\\bi am agree\\b",
      "replacement" : "I agree",
      "usage" : "只調整這一處；請確認整句意思。"
    },
    {
      "contexts" : [

      ],
      "explanation" : "discuss 是及物動詞，可直接接討論的主題，不需要 about。",
      "id" : "discuss",
      "intents" : [

      ],
      "kind" : "grammar",
      "meaningWarning" : null,
      "pattern" : "\\bdiscuss about\\b",
      "replacement" : "discuss",
      "usage" : "只調整這一處；請確認整句意思。"
    },
    {
      "contexts" : [

      ],
      "explanation" : "look forward to 中的 to 是介系詞，後接動名詞 hearing。",
      "id" : "look-forward",
      "intents" : [

      ],
      "kind" : "grammar",
      "meaningWarning" : null,
      "pattern" : "\\blook forward to hear\\b",
      "replacement" : "look forward to hearing",
      "usage" : "只調整這一處；請確認整句意思。"
    },
    {
      "contexts" : [

      ],
      "explanation" : "I、you、we、they 搭配 have。",
      "id" : "have-plural",
      "intents" : [

      ],
      "kind" : "grammar",
      "meaningWarning" : null,
      "pattern" : "\\b(i|you|we|they) has\\b",
      "replacement" : "$1 have",
      "usage" : "只調整這一處；請確認整句意思。"
    },
    {
      "contexts" : [

      ],
      "explanation" : "現在式的第三人稱單數搭配 has。",
      "id" : "has-singular",
      "intents" : [

      ],
      "kind" : "grammar",
      "meaningWarning" : null,
      "pattern" : "\\b(he|she|it) have\\b",
      "replacement" : "$1 has",
      "usage" : "只調整這一處；請確認整句意思。"
    },
    {
      "contexts" : [

      ],
      "explanation" : "第三人稱單數使用 doesn't；保留原本的否定意思。",
      "id" : "doesnt",
      "intents" : [

      ],
      "kind" : "grammar",
      "meaningWarning" : null,
      "pattern" : "\\b(he|she|it) don't\\b",
      "replacement" : "$1 doesn't",
      "usage" : "只調整這一處；請確認整句意思。"
    },
    {
      "contexts" : [

      ],
      "explanation" : "didn't 已表達過去式，後面的 go 使用原形。",
      "id" : "didnt-go",
      "intents" : [

      ],
      "kind" : "grammar",
      "meaningWarning" : null,
      "pattern" : "\\bdidn't went\\b",
      "replacement" : "didn't go",
      "usage" : "只調整這一處；請確認整句意思。"
    },
    {
      "contexts" : [

      ],
      "explanation" : "冠詞看發音：university 以子音 /j/ 起首，使用 a。",
      "id" : "a-university",
      "intents" : [

      ],
      "kind" : "grammar",
      "meaningWarning" : null,
      "pattern" : "\\ban university\\b",
      "replacement" : "a university",
      "usage" : "只調整這一處；請確認整句意思。"
    },
    {
      "contexts" : [

      ],
      "explanation" : "hour 的 h 不發音，以母音起首，使用 an。",
      "id" : "an-hour",
      "intents" : [

      ],
      "kind" : "grammar",
      "meaningWarning" : null,
      "pattern" : "\\ba hour\\b",
      "replacement" : "an hour",
      "usage" : "只調整這一處；請確認整句意思。"
    },
    {
      "contexts" : [

      ],
      "explanation" : "「取決於／依賴」的常用搭配是 depend on。",
      "id" : "depend-on",
      "intents" : [

      ],
      "kind" : "grammar",
      "meaningWarning" : null,
      "pattern" : "\\bdepend of\\b",
      "replacement" : "depend on",
      "usage" : "只調整這一處；請確認整句意思。"
    },
    {
      "contexts" : [

      ],
      "explanation" : "information 通常不可數；多筆資訊可說 pieces of information。",
      "id" : "information",
      "intents" : [

      ],
      "kind" : "grammar",
      "meaningWarning" : null,
      "pattern" : "\\binformations\\b",
      "replacement" : "information",
      "usage" : "只調整這一處；請確認整句意思。"
    },
    {
      "contexts" : [

      ],
      "explanation" : "advice 通常不可數；一個建議可說 a piece of advice。",
      "id" : "advice",
      "intents" : [

      ],
      "kind" : "grammar",
      "meaningWarning" : null,
      "pattern" : "\\badvices\\b",
      "replacement" : "advice",
      "usage" : "只調整這一處；請確認整句意思。"
    },
    {
      "contexts" : [

      ],
      "explanation" : "receive 的正確拼字是 ei。",
      "id" : "receive",
      "intents" : [

      ],
      "kind" : "spelling",
      "meaningWarning" : null,
      "pattern" : "\\brecieve\\b",
      "replacement" : "receive",
      "usage" : "只調整這一處；請確認整句意思。"
    },
    {
      "contexts" : [

      ],
      "explanation" : "常見字母順序誤植：teh → the。",
      "id" : "the",
      "intents" : [

      ],
      "kind" : "spelling",
      "meaningWarning" : null,
      "pattern" : "\\bteh\\b",
      "replacement" : "the",
      "usage" : "只調整這一處；請確認整句意思。"
    },
    {
      "contexts" : [

      ],
      "explanation" : "英文第一人稱代名詞 I 要大寫。",
      "id" : "capital-i",
      "intents" : [

      ],
      "kind" : "grammar",
      "meaningWarning" : null,
      "pattern" : "\\bi\\b",
      "replacement" : "I",
      "usage" : "只調整這一處；請確認整句意思。"
    },
    {
      "contexts" : [

      ],
      "explanation" : "中文說「開燈」，英文通常用 turn on 表示啟動電器。",
      "id" : "light-on",
      "intents" : [

      ],
      "kind" : "collocation",
      "meaningWarning" : null,
      "pattern" : "\\bopen the light\\b",
      "replacement" : "turn on the light",
      "usage" : "指把燈打開時使用；若是實際打開燈具，請保留原句。"
    },
    {
      "contexts" : [

      ],
      "explanation" : "一般「拍照」搭配 take a photo。",
      "id" : "photo",
      "intents" : [

      ],
      "kind" : "collocation",
      "meaningWarning" : null,
      "pattern" : "\\bmake a photo\\b",
      "replacement" : "take a photo",
      "usage" : "適合拍照；製作或合成圖片時不一定適用。"
    },
    {
      "contexts" : [

      ],
      "explanation" : "形容雨勢大，常用 heavy rain，而不是直譯 big rain。",
      "id" : "heavy-rain",
      "intents" : [

      ],
      "kind" : "collocation",
      "meaningWarning" : null,
      "pattern" : "\\bbig rain\\b",
      "replacement" : "heavy rain",
      "usage" : "一般敘述與正式寫作皆可使用。"
    },
    {
      "contexts" : [

      ],
      "explanation" : "「做決定」的常用搭配是 make a decision。",
      "id" : "make-decision",
      "intents" : [

      ],
      "kind" : "collocation",
      "meaningWarning" : null,
      "pattern" : "\\bdo a decision\\b",
      "replacement" : "make a decision",
      "usage" : "適合日常與商務溝通。"
    },
    {
      "contexts" : [

      ],
      "explanation" : "excellent 更精煉，但讚美程度也更強。",
      "id" : "excellent",
      "intents" : [

      ],
      "kind" : "tone",
      "meaningWarning" : "會加強原本的肯定程度。",
      "pattern" : "\\bvery good\\b",
      "replacement" : "excellent",
      "usage" : "適合明確肯定或讚美。"
    },
    {
      "contexts" : [
        "business",
        "academic"
      ],
      "explanation" : "表達個人觀點的較正式說法，不代表證據更充分。",
      "id" : "in-my-view",
      "intents" : [
        "formal"
      ],
      "kind" : "tone",
      "meaningWarning" : null,
      "pattern" : "\\bI think\\b",
      "replacement" : "In my view",
      "usage" : "適合書面論述。"
    },
    {
      "contexts" : [

      ],
      "explanation" : "please let me know 常用於禮貌地請對方告知資訊。",
      "id" : "let-me-know",
      "intents" : [

      ],
      "kind" : "collocation",
      "meaningWarning" : null,
      "pattern" : "\\bplease tell me\\b",
      "replacement" : "please let me know",
      "usage" : "適合聊天或郵件；不是所有 tell me 的情境都能互換。"
    },
    {
      "contexts" : [
        "general",
        "chat"
      ],
      "explanation" : "a piece of cake 是「輕而易舉」的口語慣用語。",
      "id" : "piece-of-cake",
      "intents" : [

      ],
      "kind" : "idiom",
      "meaningWarning" : null,
      "pattern" : "\\bvery easy\\b",
      "replacement" : "a piece of cake",
      "usage" : "適合朋友聊天，不建議正式報告使用。"
    },
    {
      "contexts" : [

      ],
      "explanation" : "適合沒有硬性期限、希望降低催促感的請求。",
      "id" : "soften-urgency",
      "intents" : [
        "gentleFollowUp"
      ],
      "kind" : "tone",
      "meaningWarning" : "會降低急迫感；不等同於「儘快」。",
      "pattern" : "\\bas soon as possible\\b",
      "replacement" : "when you get a chance",
      "usage" : "有截止時間時，應保留期限或原句。"
    }
  ],
  "schemaVersion" : 1,
  "sourceSHA256" : "70e8891758b3c2af60ac1195de750d331b3b14d76e9b8c9b9eba0d51a1b98618"
};if(typeof module==='object'&&module.exports)module.exports=catalog;else root.EnglishCatRules=catalog;})(typeof globalThis!=='undefined'?globalThis:this);
