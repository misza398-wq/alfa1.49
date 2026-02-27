// assets/js/common/constants.js
export const countries = {
    pl: { flag: '🇵🇱', names: ['Nowak', 'Wiśniewski', 'Kowalczyk', 'Kamiński', 'Lewandowski', 'Zieliński', 'Szymański', 'Woźniak', 'Dąbrowski', 'Kozłowski', 'Jankowski', 'Mazur', 'Kwiatkowski', 'Krawczyk', 'Piotrowski', 'Grabowski', 'Nowakowski', 'Pawłowski', 'Michalski', 'Wróbel'] },
    de: { flag: '🇩🇪', names: ['Schmidt', 'Müller', 'Fischer', 'Weber', 'Schulz', 'Wagner', 'Becker', 'Hoffmann', 'Koch', 'Richter'] },
    fr: { flag: '🇫🇷', names: ['Dupont', 'Martin', 'Bernard', 'Petit', 'Robert', 'Richard', 'Durand', 'Moreau', 'Simon', 'Laurent'] },
    it: { flag: '🇮🇹', names: ['Rossi', 'Ferrari', 'Bianchi', 'Romano', 'Colombo', 'Ricci', 'Marino', 'Greco', 'Bruno', 'Gallo'] },
    es: { flag: '🇪🇸', names: ['García', 'Rodríguez', 'González', 'Fernández', 'López', 'Martínez', 'Sánchez', 'Pérez', 'Gómez', 'Jiménez'] },
    uk: { flag: '🇬🇧', names: ['Smith', 'Jones', 'Williams', 'Brown', 'Taylor', 'Davies', 'Evans', 'Thomas', 'Johnson', 'Roberts'] },
    se: { flag: '🇸🇪', names: ['Andersson', 'Johansson', 'Karlsson', 'Nilsson', 'Eriksson', 'Larsson', 'Olsson', 'Persson', 'Svensson', 'Gustafsson'] },
    no: { flag: '🇳🇴', names: ['Hansen', 'Johansen', 'Olsen', 'Larsen', 'Andersen', 'Pedersen', 'Nilsen', 'Kristiansen', 'Jensen', 'Karlsen'] },
    fi: { flag: '🇫🇮', names: ['Korhonen', 'Virtanen', 'Mäkinen', 'Nieminen', 'Mäkelä', 'Hämäläinen', 'Laine', 'Heikkinen', 'Koskinen', 'Järvinen'] },
    nl: { flag: '🇳🇱', names: ['Jansen', 'de Jong', 'de Vries', 'van Dijk', 'Bakker', 'Visser', 'Smit', 'Meijer', 'Mulder', 'de Boer'] },
    us: { flag: '🇺🇸', names: ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez'] },
    cn: { flag: '🇨🇳', names: ['Li', 'Wang', 'Zhang', 'Liu', 'Chen', 'Yang', 'Huang', 'Zhao', 'Wu', 'Zhou'] },
    jp: { flag: '🇯🇵', names: ['Sato', 'Suzuki', 'Takahashi', 'Tanaka', 'Watanabe', 'Ito', 'Yamamoto', 'Nakamura', 'Kobayashi', 'Kato'] },
    br: { flag: '🇧🇷', names: ['Silva', 'Santos', 'Oliveira', 'Souza', 'Rodrigues', 'Ferreira', 'Alves', 'Pereira', 'Lima', 'Gomes'] },
    au: { flag: '🇦🇺', names: ['Smith', 'Jones', 'Williams', 'Brown', 'Wilson', 'Taylor', 'Johnson', 'White', 'Martin', 'Anderson'] },
    za: { flag: '🇿🇦', names: ['Botha', 'Smit', 'van der Merwe', 'Jacobs', 'Nel', 'Fourie', 'du Plessis', 'Venter', 'Coetzee', 'Meyer'] },
    ru: { flag: '🇷🇺', names: ['Ivanov', 'Smirnov', 'Kuznetsov', 'Popov', 'Vasiliev', 'Petrov', 'Sokolov', 'Mikhailov', 'Novikov', 'Fedorov'] },
    in: { flag: '🇮🇳', names: ['Kumar', 'Singh', 'Sharma', 'Verma', 'Patel', 'Yadav', 'Reddy', 'Gupta', 'Mehta', 'Malhotra'] }
};

export const availableBonuses = [
    { id: 'trainingBoost', name: '🏋️ +10% do treningu (wszystkie cechy)', cost: 100, desc: 'Stały wzrost efektywności treningu o 10%.', maxOnce: true },
    { id: 'prizeBoost', name: '💰 +5% do nagród z zawodów', cost: 50, desc: 'Stały wzrost wygranych pieniędzy o 5%.', maxOnce: true },
    { id: 'startAge19', name: '👶 Start w wieku 19 lat', cost: 100, desc: 'Nowy zawodnik zaczyna karierę mając 19 lat.', maxOnce: true },
    { id: 'hotelBonusLevels', name: '🏨 Hotel +3 poziomy', cost: 100, desc: 'Hotel działa tak, jakby miał 3 poziomy więcej (koszt ulepszeń bez zmian).', maxOnce: true },
    { id: 'statMultiplier', name: '📈 +5% do statystyk', cost: 100, desc: 'Wszystkie statystyki zwiększone o 5% (wpływa na wyniki).', maxOnce: true },
    { id: 'olympicAutoCamp', name: '🥇 Automatyczny obóz przed IO', cost: 100, desc: 'Przed IO dostajesz darmowy obóz +10 cm do wyniku.', maxOnce: true },
    { id: 'specializationUnlock', name: '🔬 Odblokuj specjalizację', cost: 150, desc: 'Pozwala kupować w centrum poziomy specjalizacji (+0.2% do wyniku za poziom).', maxOnce: true }
];

export const achievementList = [
    { id: '6m', desc: 'Skocz 6.0 m', pts: 10 },
    { id: '7m', desc: 'Skocz 7.0 m', pts: 15 },
    { id: '8m', desc: 'Skocz 8.0 m', pts: 20 },
    { id: '9m', desc: 'Skocz 9.0 m', pts: 30 },
    { id: 'win1', desc: 'Wygraj zawody ligowe', pts: 10 },
    { id: 'win10', desc: 'Wygraj 10 razy', pts: 20 },
    { id: 'win50', desc: 'Wygraj 50 razy', pts: 30 },
    { id: 'mpMedal', desc: 'Zdobyj medal MP', pts: 15 },
    { id: 'mpGold', desc: 'Złoty medal MP', pts: 20 },
    { id: 'euMedal', desc: 'Zdobyj medal ME', pts: 20 },
    { id: 'euGold', desc: 'Złoty medal ME', pts: 25 },
    { id: 'wcMedal', desc: 'Zdobyj medal MŚ', pts: 25 },
    { id: 'wcGold', desc: 'Złoty medal MŚ', pts: 30 },
    { id: 'ioMedal', desc: 'Zdobyj medal IO', pts: 30 },
    { id: 'ioGold', desc: 'Złoty medal IO', pts: 40 },
    { id: 'allGold', desc: 'Złoto we wszystkich imprezach', pts: 50 },
    { id: 'seasons10', desc: 'Ukończ 10 sezonów', pts: 15 },
    { id: 'seasons20', desc: 'Ukończ 20 sezonów', pts: 25 },
    { id: 'train100', desc: 'Wykonaj 100 treningów', pts: 10 },
    { id: 'train500', desc: 'Wykonaj 500 treningów', pts: 20 },
    { id: 'spent100k', desc: 'Wydaj 100 000 zł', pts: 15 },
    { id: 'spent1M', desc: 'Wydaj 1 000 000 zł', pts: 30 },
    { id: 'stat50', desc: 'Osiągnij poziom 50 w dowolnej umiejętności', pts: 15 },
    { id: 'stat70', desc: 'Osiągnij poziom 70', pts: 20 },
    { id: 'stat90', desc: 'Osiągnij poziom 90', pts: 25 },
    { id: 'stat110', desc: 'Osiągnij poziom 110', pts: 30 },
    { id: 'medals10', desc: 'Zdobyj 10 medali ogółem', pts: 20 },
    { id: 'medals30', desc: 'Zdobyj 30 medali', pts: 30 },
    { id: 'medals50', desc: 'Zdobyj 50 medali', pts: 40 },
    { id: 'record8_5', desc: 'Rekord życiowy 8.5 m', pts: 25 }
];