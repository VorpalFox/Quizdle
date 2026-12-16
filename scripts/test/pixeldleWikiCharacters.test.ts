import { describe, expect, it } from 'vitest'
import { characterName, DEVELOPMENT, citedYear, introAliases, introText, templateGames, isCharacterCategory, isCharacterPage, introAlignment, introFunction, introRoles, listedCharacters, pageIntro, pronounGender, sameCharacter, textHair } from '../pixeldleWikiCharacters.js'

describe('pages des personnages', () => {
  it('retire la précision entre parenthèses du nom', () => {
    expect(characterName('Bayonetta (character)')).toBe('Bayonetta')
    expect(characterName('Sam B')).toBe('Sam B')
    expect(characterName('BE2:Man')).toBe('Man')
  })

  it('écarte les listes, les sous-pages et les versions anime', () => {
    expect(isCharacterPage('List of characters')).toBe(false)
    expect(isCharacterPage('Jinpei Jiba (anime)')).toBe(false)
    expect(isCharacterPage('Daud/Gallery')).toBe(false)
    expect(isCharacterPage('Daud')).toBe(true)
  })

  it('écarte les catégories d\'images et de doubleurs', () => {
    expect(isCharacterCategory('Category:Character images')).toBe(false)
    expect(isCharacterCategory('Category:Voice actors')).toBe(false)
    expect(isCharacterCategory('Category:Antagonists')).toBe(true)
  })
})

describe('pronounGender', () => {
  it('compte les pronoms du texte, sans les modèles', () => {
    expect(pronounGender("'''Henry''' is the main character. He lives in a tower. His wife is ill, so he left.")).toBe('Male')
    expect(pronounGender("{{Quote|he said he was he}} '''Delilah''' is a lookout. She talks to Henry; her voice is all he hears. She drinks.")).toBe('Female')
  })

  it('ne tranche pas sans assez de pronoms ou quand les deux se mélangent', () => {
    expect(pronounGender('The Employees are the workers of the company. They work.')).toBeNull()
    expect(pronounGender('He met her. She told him. He left her. She cried.')).toBeNull()
  })
})

describe('sameCharacter', () => {
  it('reconnaît un nom raccourci', () => {
    expect(sameCharacter('Rockwell', 'Edmund Rockwell')).toBe(true)
    expect(sameCharacter('Corvo Attano', 'corvo')).toBe(true)
    expect(sameCharacter('Tim LeBlanc', 'Eric LeBlanc')).toBe(false)
  })
})

describe('citedYear', () => {
  const games = [{ names: ['Far Cry'], year: 2004 }, { names: ['Far Cry 3'], year: 2012 }, { names: ['Far Cry 5'], year: 2018 }]
  it('prend la 1re apparition citée, sinon le plus ancien des jeux cités', () => {
    expect(citedYear({ first: ['Far Cry 5'], all: ['Far Cry 3', 'Far Cry 5'] }, games)).toBe(2018)
    expect(citedYear({ first: [], all: ['Far Cry 5', 'Far Cry 3'] }, games)).toBe(2012)
    expect(citedYear({ first: ['Returning Home'], all: [] }, games)).toBeNull()
  })

  it('trouve les titres collés, sans prendre « Far Cry » dans « Far Cry 3 » (sous-titre en dernier recours)', () => {
    expect(citedYear({ first: [], all: ['Far Cry 5 Far Cry 3'] }, games)).toBe(2012)
    expect(citedYear({ first: [], all: ['Far Cry 3: Blood Dragon'] }, games)).toBe(2012)
    expect(citedYear({ first: [], all: ['Far Cry Far Cry 5'] }, games)).toBe(2004)
  })

  it("reconnaît un titre dont l'apostrophe a sauté", () => {
    const edge = [{ names: ["Mirror's Edge"], year: 2008 }, { names: ["Mirror's Edge Catalyst"], year: 2016 }]
    expect(citedYear({ first: [], all: ['Mirrors Edge Catalyst'] }, edge)).toBe(2016)
    expect(citedYear({ first: [], all: ['Mirrors Edge'] }, edge)).toBe(2008)
  })
})

describe('pronounGender, groupes', () => {
  it('écarte un groupe dont le texte dit surtout « they »', () => {
    expect(pronounGender("'''Clockwork Soldiers''' are machines. They patrol. They were built by Jindosh, his finest work; he is proud of them and their power. He sells them.")).toBeNull()
  })
})

describe('introFunction', () => {
  it('CompagnonOuAssistant_Explicite', () => {
    expect(introFunction("Epona is Link's horse in many games.")).toBe('Companion')
    expect(introFunction('ADA is the AI assistant of the pioneer.')).toBe('Assistant')
    expect(introFunction('Paimon accompanies the Traveler as their guide.')).toBe('Assistant')
    expect(introFunction('MLA, short for Milton Library Assistant, is an AI.')).toBe('Assistant')
    expect(introFunction('', 'Guide')).toBe('Assistant')
  })

  it('RoleDHistoire_Null', () => {
    expect(introFunction('Morrigan is a possible companion in Dragon Age.')).toBeNull()
    expect(introFunction('Louis is an assistant manager at a store.')).toBeNull()
    expect(introFunction('Gwen is a spirit. She will guide Stella in her adventures.')).toBeNull()
  })
})

describe('introAlignment', () => {
  it('Hostile_OuAmical', () => {
    expect(introAlignment('Nightmare is a final boss in the Kirby series.')).toBe('hostile')
    expect(introAlignment('Shiranui is the historical hero who saved Kamiki Village.')).toBe('friendly')
  })

  it('DernierIndiceGagne', () => {
    expect(introAlignment('Athena serving as the deuteragonist-turned-final antagonist.')).toBe('hostile')
  })

  it('SansIndice_Null', () => {
    expect(introAlignment('The Outsider is a mysterious being, neither good nor evil.')).toBeNull()
  })
})

describe('introRoles', () => {
  it('LegendeDImageAvecUnLien_Retiree', () => {
    const page = "[[File:King.jpg|thumb|An image of the King, from a defunct [[Uru website]].]]\n'''Ahlsendar''' is a merchant. He sells books."
    expect(introRoles(introText(page))).toEqual(['merchant'])
  })

  it('RoleApresVirguleEtAnd', () => {
    expect(introRoles('Corin Wickes is a playable Agent in Zenless Zone Zero, and a Maid of Victoria Housekeeping Co.')).toEqual(['Maid of Victoria Housekeeping Co'])
    // Le modèle de la faction retiré (wiki de ZZZ) : le « of the » qui reste part aussi
    expect(introRoles('Nicole Demara is a playable Agent in Zenless Zone Zero, and the leader of the .')).toEqual(['leader'])
    expect(introRoles('Tokyo is a city in Japan, and Osaka is another one.')).toEqual(['city'])
  })

  it('ConsidereComme_CommeIs', () => {
    expect(introRoles('Grimgor Ironhide is considered by many to be one of the greatest Black Orc warbosses.')).toEqual(['greatest Black Orc warbosses'])
  })

  it('NomPropreApresAnd_PasUnRole', () => {
    expect(introRoles('The Machine God is the bestower of all knowledge and the Emperor of Mankind.')).toEqual(['bestower of all knowledge'])
  })

  it('ParagraphesRecolles_DeuxPhrases', () => {
    expect(introRoles('Rasmus is a character in Solasta II., He is a merchant in Tor Wen.')).toEqual(['merchant'])
  })

  it('CeQuIlEst_SansLaSuite', () => {
    expect(introRoles('William Overbeck is a Vietnam veteran who served in the Army.')).toEqual(['Vietnam veteran'])
    expect(introRoles('Marle is the princess of Guardia.')).toEqual(['princess of Guardia'])
  })

  it('RoleDHistoireOuFamille_Ignore', () => {
    expect(introRoles('Magolor is a major character in the Kirby franchise.')).toEqual([])
    expect(introRoles('Marcus is the son of Fox McCloud.')).toEqual([])
    expect(introRoles('Nunnally is the Eleventh Prince Lelouch vi Britannia\'s younger sister.')).toEqual([])
    expect(introRoles('Mio is Ushio\'s younger sister and a first-year high school student.')).toEqual(['a first-year high school student'])
  })

  it('RoleApresLaCoupure_Garde', () => {
    expect(introRoles('Marie is a young girl from the city of Sanguine Lotus and apprentice of the witch Ione.')).toEqual(['young girl', 'apprentice of the witch Ione'])
  })

  it('NomPropreApresLaCoupure_Ignore', () => {
    expect(introRoles('Taki is a student from Tokyo and Osaka.')).toEqual(['student'])
    expect(introRoles('The Knight is a vessel born from the Pale King and the White Lady.')).toEqual(['vessel born'])
  })
})

describe('textHair', () => {
  it('SectionAppearance_Prioritaire', () => {
    const page = ['Her rival has [[Black|black]] hair.', '== Appearance ==', "She has long '''blonde hair''' tied in a ponytail.", '== Story ==', 'Text'].join('\n')
    expect(textHair(page)?.colors).toEqual(['Blond'])
  })

  it('VersionPasSortie_Sautee', () => {
    const page = ['== Trivia ==', '* In early access of the game she had purple hair', '* She has long red hair.'].join('\n')
    expect(textHair(page)?.colors).toEqual(['Red'])
  })

  it('SansSection_ToutLeTexte', () => {
    expect(textHair('A tall man with short brown hair and a beard.')?.colors).toEqual(['Brown'])
  })

  it('CheveuxSombres_Noirs', () => {
    expect(textHair('He has dark hair and eyes with a stern voice.')?.colors).toEqual(['Black'])
    expect(textHair('She has short, dark hair.')?.colors).toEqual(['Black'])
    expect(textHair('A boy with dark brown hair.')?.colors).toEqual(['Brown'])
    expect(textHair('A boy with medium length dark reddish hair.')).toBeNull()
    expect(textHair('Pauline has dark hair. Later art gives her long brown hair.')?.colors).toEqual(['Brown'])
  })

  it('NuancesEtIncise_LuesAussi', () => {
    expect(textHair('She wears her dark-brown and reddish-accented hair long and mussed.')?.colors).toEqual(['Brown', 'Red'])
    expect(textHair('Jaheira wears her silvery-chestnut hair in neatly braided rows.')?.colors).toEqual(['Silver', 'Brown'])
    expect(textHair('== Appearance ==\nHer hair, kept shoulder-length, is auburn and straight.\n== Other ==\nx')?.colors).toEqual(['Brown', 'Red'])
  })

  it('AccessoireOuCitation_PasLesCheveux', () => {
    expect(textHair('Her fur is tied into a ponytail by a red hair tie.')).toBeNull()
    expect(textHair('{{quote|1=I like blue hair... and blue fire!|2=Gwendolin}} Gwendolin wears goggles.')).toBeNull()
  })

  it('PasDeCheveux_Null', () => {
    expect(textHair('A robot made of steel.')).toBeNull()
  })

  it('saute les phrases sur la conception (Wikipédia)', () => {
    const page = 'The original design had him with white hair. Mercy is a Swiss woman with long blonde hair.'
    expect(textHair(page, DEVELOPMENT)?.colors).toEqual(['Blond'])
    expect(textHair('The novel redesigns him with long red hair.', DEVELOPMENT)).toBeNull()
  })
})

describe('introText', () => {
  it('TexteAvantLaPremiereSection_SansInfobox', () => {
    const page = '{{Character|name = Skorge}}\n\'\'\'Skorge\'\'\' is the secondary antagonist of [[Gears of War 2]].\n== Biography ==\nIn [[Gears of War 3]]...'
    expect(introText(page)).toBe('Skorge is the secondary antagonist of Gears of War 2.')
  })
})

describe('citedYear, introduction', () => {
  const games = [{ names: ['Gears of War'], year: 2006 }, { names: ['Gears of War 2'], year: 2008 }]
  it('InfoboxMuette_PlusAncienJeuDeLIntroduction', () => {
    expect(citedYear({ first: [], all: [], intro: ['Skorge is the secondary antagonist of Gears of War 2.'] }, games)).toBe(2008)
  })

  it('InfoboxCiteUnJeu_PasseAvantLIntroduction', () => {
    expect(citedYear({ first: ['Gears of War'], all: [], intro: ['... of Gears of War 2.'] }, games)).toBe(2006)
  })
})

describe('templateGames', () => {
  it('CodesDesJeux_SansRomans', () => {
    expect(templateGames('{{Games|GOW2|GOW3|ASPHO|QUICK}}\n{{Character')).toEqual(['GOW2', 'GOW3'])
    expect(templateGames('{{Games|III=y|VC=y|O=<small>model</small>}}')).toEqual(['III', 'VC'])
  })

  it('CodesTraduits_AnneeDuJeu', () => {
    const games = [{ names: ['Gears of War'], year: 2006 }, { names: ['Gears of War 2'], year: 2008 }]
    expect(citedYear({ first: [], all: templateGames('{{Games|GOW2|GOW3}}') }, games)).toBe(2008)
  })
})

describe('page qui présente plusieurs personnages', () => {
  const page = `'''Sundered''' features a small cast.

== Protagonist ==
=== Eshe ===
{{Character Infobox
| name   = Eshe
| gender = Female
}}
'''Eshe''' is the protagonist.

==== Dark Eshe ====
A ghost-like figure with red hair.

== The Valkyries ==
The Valkyries were founded by soldiers.

=== Leonard Waters ===
{{Character Infobox
| name   = Leonard Waters
| gender = Male
}}
'''General Leonard Waters''' led the expedition.

== Minor characters ==
{| class="wikitable"
|}`

  it('un personnage par infobox, avec le texte qui la suit jusqu’à la section suivante', () => {
    const listed = listedCharacters(page)
    expect(listed.map(({ name }) => name)).toEqual(['Eshe', 'Leonard Waters'])
    expect(listed[0]!.text).toContain('Dark Eshe')
    expect(listed[0]!.text).not.toContain('Valkyries were founded')
    expect(listed[1]!.text).toContain('led the expedition')
    expect(listed[1]!.text).not.toContain('Minor characters')
  })

  it('rien sans infobox', () => {
    expect(listedCharacters("'''Bob''' is a character.")).toEqual([])
  })
})

describe('pageIntro', () => {
  it('SansIntro_DescriptionDuModèle', () => {
    const clueBox = '\n{{ClueBox\n| name = {{PAGENAME}}\n| description = A geologist assaying viability of Gravoi\'s mines.\n| location = The Villa\n}}\n\n{{CharacterQuote\n|text="Smart, kind."\n}}'
    expect(introRoles(pageIntro(clueBox))).toEqual(["geologist assaying viability of Gravoi's mines"])
    const twoSentences = '{{ClueBox\n| description = Sergio\'s father. One of the old miners of Gravoi.\n}}'
    expect(introRoles(pageIntro(twoSentences))).toContain('old miners of Gravoi')
  })

  it('AvecIntro_DescriptionIgnorée', () => {
    expect(pageIntro('{{Infobox\n| description = A pilot.\n}}\nBob is a farmer.')).toBe('Bob is a farmer.')
  })

  it('PhraseAvecVerbe_PasDePréfixe', () => {
    expect(pageIntro('{{Box\n| description = A homeless man. He is dirty.\n}}')).toBe('It is A homeless man. He is dirty.')
  })
})

describe('introAliases', () => {
  it('NomEnGrasAnnonce_Alias', () => {
    expect(introAliases("'''Marcus Miles''' better known as '''Beast''' is the cousin of the dwarven queen.")).toEqual(['Beast'])
    expect(introAliases("'''Roxanne Wolf''', also known as '''Roxy''', is a glamrock animatronic.")).toEqual(['Roxy'])
    expect(introAliases("'''Braccus Rex''', also known as '''The Source King,''' is a former ruler.")).toEqual(['The Source King'])
    expect(introAliases("'''Arnaud Malpart''' (pronunced are-no), also known as the '''Wall''', is a knight.")).toEqual(['The Wall'])
    expect(introAliases("'''Artorias''', also known as '''\"Wolf Knight\"''', is a knight.")).toEqual(['Wolf Knight'])
    expect(introAliases("'''Damian''' also known as '''the Damned One''' or '''[[Damned|The Damned]]''' is a son.")).toEqual(['the Damned One', 'The Damned'])
  })

  it('AutresGras_Ignores', () => {
    expect(introAliases("'''Fane''' is an [[Eternal]] scholar from '''Divinity'''.")).toEqual([])
    expect(introAliases("'''ZixZax''', sometimes referred to as Zixzax, is an imp.")).toEqual([])
  })
})
