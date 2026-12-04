Config = {}

Config.Debug = true

Config.SettingsCommand = 'hypeui'

-- Players may save their own theme in the settings panel; false = everyone sees the server theme
Config.PlayerThemes = true

-- Set a component to false to turn it off; its exports then warn once and do nothing
Config.Components = {
    notify = true,
    progress = true,
    textui = true,
    alert = true,
    input = true,
    context = true,
    radial = true,
    menu = true,
    minigames = true,
}

-- Word Wiz answers: exactly 5 letters each, Turkish letters (Ç Ğ İ I Ö Ş Ü) allowed; empty = built-in English list
-- A call can still pass its own list with { words = { ... } }
Config.WordWizWords = {
    'KALEM', 'KAPAK', 'ARABA', 'BALIK', 'ÇANTA', 'DEMİR', 'ELMAS', 'FENER',
    'GÜNEŞ', 'KİLİT', 'KÖPEK', 'LİMON', 'POLİS', 'RADYO', 'SİLAH', 'ŞEKER',
    'TABAK', 'KASAP', 'ÇEKİÇ', 'BIÇAK', 'KUMAR', 'ALTIN', 'KAYIT', 'ŞİFRE',
    'BOMBA', 'TÜFEK', 'ÇELİK', 'KABLO', 'DOLAR', 'BANKA', 'HESAP', 'KÖPRÜ',
    'LİMAN', 'PİLOT', 'MOTOR', 'KOLYE', 'YÜZÜK', 'KASKO', 'DÜMEN', 'TAKSİ',
}
