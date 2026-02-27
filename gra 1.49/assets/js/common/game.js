// assets/js/common/game.js
import { countries, availableBonuses, achievementList } from './constants.js';

export class Game {
    constructor(config) {
        this.config = config;
        this.player = null;
        this.medalsDetail = null;
        this.upgrades = null;
        this.club = null;
        this.season = null;
        this.achievements = null;
        this.gloryPoints = 0;
        this.permanentBonuses = null;
        this.trainingAlloc = { spd: 34, str: 33, tec: 33 };
        this.savedProfiles = [
            { spd: 34, str: 33, tec: 33 },
            { spd: 34, str: 33, tec: 33 },
            { spd: 34, str: 33, tec: 33 }
        ];
        this.currentChamp = null;
        this.creationState = { spd: 1, str: 1, tec: 1, points: 0 };
        this.careerCount = 1; // liczba ukończonych karier (zaczynamy od 1)

        this.initDefaultState();
        this.initEventListeners();
    }

    initDefaultState() {
        this.player = {
            firstName: 'Michał',
            lastName: 'Kowalski',
            age: 20,
            speed: 1,
            strength: 1,
            technique: 1,
            money: 1000,
            record: 0,
            fatigue: 0,
            achievements: { mp: false, eu: false, wc: false, olympic: false },
            league: 5,
            lastResult: 0,
            bestThisSeason: 0,
            nick: 'Skoczek',
            totalWins: 0,
            trainingsCount: 0,
            totalSpent: 0
        };

        this.medalsDetail = {
            mp: { gold: 0, silver: 0, bronze: 0 },
            eu: { gold: 0, silver: 0, bronze: 0 },
            wc: { gold: 0, silver: 0, bronze: 0 },
            olympic: { gold: 0, silver: 0, bronze: 0 }
        };

        this.achievements = {};
        achievementList.forEach(a => this.achievements[a.id] = false);

        this.upgrades = {
            speedLevel: 1,
            strengthLevel: 1,
            techLevel: 1,
            versatileLevel: 1,
            efficiencyLevel: 1,
            supercompLevel: 1
        };

        this.club = {
            hqLevel: 1,
            stadiumLevel: 1,
            regenLevel: 1,
            scoutLevel: 1,
            hotelLevel: 1
        };

        this.season = {
            phase: 'preparation',
            prepTrainLeft: 4,
            prepCampLeft: 2,
            compTrainLeft: 2,
            compMeetsLeft: 5,
            compCampLeft: 2,
            campBonus: null,
            year: 1,
            championshipQueue: []
        };

        this.permanentBonuses = {
            trainingBoost: false,
            prizeBoost: false,
            startAge19: false,
            hotelBonusLevels: 0,
            statMultiplier: 0,
            olympicAutoCamp: false,
            specializationUnlocked: false,
            specializationLevel: 0
        };
    }

    // ===== Zapis i odczyt =====
    saveGame() {
        const gameState = {
            player: this.player,
            medalsDetail: this.medalsDetail,
            upgrades: this.upgrades,
            club: this.club,
            season: this.season,
            savedProfiles: this.savedProfiles,
            trainingAlloc: this.trainingAlloc,
            achievements: this.achievements,
            gloryPoints: this.gloryPoints,
            permanentBonuses: this.permanentBonuses,
            currentChamp: this.currentChamp,
            careerCount: this.careerCount
        };
        localStorage.setItem('skokManagerSave', JSON.stringify(gameState));
    }

    loadGame() {
        const saved = localStorage.getItem('skokManagerSave');
        if (saved) {
            try {
                const data = JSON.parse(saved);
                this.player = { ...this.player, ...data.player };
                this.medalsDetail = data.medalsDetail || this.medalsDetail;
                this.upgrades = data.upgrades || this.upgrades;
                this.club = data.club || this.club;
                this.season = data.season || this.season;
                this.savedProfiles = data.savedProfiles || this.savedProfiles;
                this.trainingAlloc = data.trainingAlloc || this.trainingAlloc;
                this.achievements = data.achievements || this.achievements;
                this.gloryPoints = data.gloryPoints || 0;
                this.permanentBonuses = data.permanentBonuses || this.permanentBonuses;
                this.currentChamp = data.currentChamp || null;
                this.careerCount = data.careerCount || 1;

                // Jeśli wczytano fazę mistrzowską, wznowimy mistrzostwa
                if (this.season.phase === 'championship' && this.currentChamp) {
                    this.showChampUI();
                    this.showScreen('championship-screen');
                }
                return true;
            } catch (e) {
                console.error('Błąd wczytywania zapisu', e);
            }
        }
        return false;
    }

    resetGame() {
        if (!confirm('⚠️ Czy na pewno chcesz rozpocząć nową grę? Wszystkie postępy zostaną utracone.')) return;
        localStorage.removeItem('skokManagerSave');
        this.initDefaultState();
        this.careerCount = 1;
        this.creationState = { spd: 1, str: 1, tec: 1, points: this.getStartPoints() };
        document.getElementById('points-total').innerText = this.creationState.points;
        document.getElementById('points-left').innerText = this.creationState.points;
        document.getElementById('spd-val').innerText = 1;
        document.getElementById('str-val').innerText = 1;
        document.getElementById('tec-val').innerText = 1;
        this.updateUI();
        this.showScreen('create-screen');
    }

    // Pełny reset gry po 5 karierach (zachowuje historię)
    resetFullGame() {
        this.player = {
            firstName: 'Nowy',
            lastName: 'Zawodnik',
            age: this.permanentBonuses.startAge19 ? 19 : 20,
            speed: 1,
            strength: 1,
            technique: 1,
            money: 1000,
            record: 0,
            fatigue: 0,
            achievements: { mp: false, eu: false, wc: false, olympic: false },
            league: 5,
            lastResult: 0,
            bestThisSeason: 0,
            nick: 'Skoczek',
            totalWins: 0,
            trainingsCount: 0,
            totalSpent: 0
        };

        this.medalsDetail = {
            mp: { gold: 0, silver: 0, bronze: 0 },
            eu: { gold: 0, silver: 0, bronze: 0 },
            wc: { gold: 0, silver: 0, bronze: 0 },
            olympic: { gold: 0, silver: 0, bronze: 0 }
        };

        this.achievements = {};
        achievementList.forEach(a => this.achievements[a.id] = false);

        this.upgrades = {
            speedLevel: 1,
            strengthLevel: 1,
            techLevel: 1,
            versatileLevel: 1,
            efficiencyLevel: 1,
            supercompLevel: 1
        };

        this.club = {
            hqLevel: 1,
            stadiumLevel: 1,
            regenLevel: 1,
            scoutLevel: 1,
            hotelLevel: 1
        };

        this.season = {
            phase: 'preparation',
            prepTrainLeft: 4,
            prepCampLeft: 2,
            compTrainLeft: 2,
            compMeetsLeft: 5,
            compCampLeft: 2,
            campBonus: null,
            year: 1,
            championshipQueue: []
        };

        this.permanentBonuses = {
            trainingBoost: false,
            prizeBoost: false,
            startAge19: false,
            hotelBonusLevels: 0,
            statMultiplier: 0,
            olympicAutoCamp: false,
            specializationUnlocked: false,
            specializationLevel: 0
        };

        this.careerCount = 1;
        this.gloryPoints = 0; // opcjonalnie – czy chcemy zerować punkty chwały? Można zostawić lub wyzerować.

        this.saveGame();

        this.creationState = { spd: 1, str: 1, tec: 1, points: this.getStartPoints() };
        document.getElementById('points-total').innerText = this.creationState.points;
        document.getElementById('points-left').innerText = this.creationState.points;
        document.getElementById('spd-val').innerText = 1;
        document.getElementById('str-val').innerText = 1;
        document.getElementById('tec-val').innerText = 1;
        this.updateUI();
        this.showScreen('create-screen');
    }

    // ===== Metody pomocnicze =====
    getStartPoints() {
        const scoutBonus = this.club.scoutLevel - 1;
        const medalBonus = this.getBonusPointsFromMedals();
        return scoutBonus + medalBonus;
    }

    getBonusPointsFromMedals() {
        let total = 0;
        total += Math.floor((this.medalsDetail.mp.gold + this.medalsDetail.mp.silver + this.medalsDetail.mp.bronze) / 5);
        total += this.medalsDetail.eu.gold + this.medalsDetail.eu.silver + this.medalsDetail.eu.bronze;
        total += (this.medalsDetail.wc.gold + this.medalsDetail.wc.silver + this.medalsDetail.wc.bronze) * 2;
        total += (this.medalsDetail.olympic.gold + this.medalsDetail.olympic.silver + this.medalsDetail.olympic.bronze) * 3;
        return total;
    }

    getHotelBonus() {
        const effectiveLevel = this.club.hotelLevel + (this.permanentBonuses.hotelBonusLevels || 0);
        return 1 + (effectiveLevel - 1) * 0.1;
    }

    getEffectiveStat(stat) {
        const multiplier = 1 + (this.permanentBonuses.statMultiplier ? 0.05 : 0);
        return stat * multiplier;
    }

    getTrainingEfficiency(statLevel) {
        let penalty = 0;
        let remaining = statLevel;
        for (let range = 1; range <= 10; range++) {
            let count = Math.min(remaining, 10);
            penalty += count * (range * 0.1);
            remaining -= count;
            if (remaining <= 0) break;
        }
        if (remaining > 0) {
            penalty += remaining * 1.2;
        }
        let efficiency = 1 - penalty / 100;
        return Math.max(0, efficiency);
    }

    getMaxEnergySum() {
        return 100 + (this.upgrades.supercompLevel - 1);
    }

    // ===== Funkcje związane z wynikami =====
    generateWind(meetType = 'league') {
        return this.config.generateWind(meetType);
    }

    applyWind(jump, wind) {
        return jump + wind * 0.1;
    }

    calculateBaseResult(spd, str, tec) {
        return this.config.calculateBaseResult(spd, str, tec, this.player.age);
    }

    getJumpRange(spd, str, tec) {
        return this.config.getJumpRange(spd, str, tec);
    }

    generateJumpWithWind(ignoreFatigue = false, forPlayer = true, customPotential = null, meetType = 'league') {
        const wind = this.generateWind(meetType);
        let jump;
        if (!forPlayer && customPotential !== null) {
            let variation = 0.98 + Math.random() * 0.04;
            jump = customPotential * variation;
        } else {
            const spd = forPlayer ? this.getEffectiveStat(this.player.speed) : 50 + Math.random() * 30;
            const str = forPlayer ? this.getEffectiveStat(this.player.strength) : 50 + Math.random() * 30;
            const tec = forPlayer ? this.getEffectiveStat(this.player.technique) : 50 + Math.random() * 30;
            const range = this.getJumpRange(spd, str, tec);
            const rand = Math.random();
            if (rand < 0.2) {
                jump = 0;
            } else if (rand < 0.3) {
                jump = range.min + Math.random() * (range.max - range.min) - 2;
                if (jump < 4.0) jump = 4.0;
            } else {
                jump = range.min + Math.random() * (range.max - range.min);
            }
        }
        if (forPlayer && !ignoreFatigue && jump !== 0) {
            jump -= this.player.fatigue * 0.01;
        }
        if (jump !== 0) {
            jump = this.applyWind(jump, wind);
            if (forPlayer && this.permanentBonuses.specializationUnlocked && this.permanentBonuses.specializationLevel > 0) {
                jump *= (1 + this.permanentBonuses.specializationLevel * 0.002);
            }
        }
        if (jump === 0) {
            return { jump: 0, wind };
        } else {
            return { jump: Math.max(4.0, jump), wind };
        }
    }

    // ===== Osiągnięcia =====
    unlockAchievement(id, points) {
        if (!this.achievements[id]) {
            this.achievements[id] = true;
            this.gloryPoints += points;
            this.saveGame();
            this.updateUI();
            alert(`🏅 Osiągnięcie zdobyte! +${points} punktów chwały.`);
        }
    }

    checkAllAchievements() {
        const p = this.player;
        const m = this.medalsDetail;

        if (p.record >= 6.0 && !this.achievements['6m']) this.unlockAchievement('6m', 10);
        if (p.record >= 7.0 && !this.achievements['7m']) this.unlockAchievement('7m', 15);
        if (p.record >= 8.0 && !this.achievements['8m']) this.unlockAchievement('8m', 20);
        if (p.record >= 9.0 && !this.achievements['9m']) this.unlockAchievement('9m', 30);
        if (p.totalWins >= 1 && !this.achievements['win1']) this.unlockAchievement('win1', 10);
        if (p.totalWins >= 10 && !this.achievements['win10']) this.unlockAchievement('win10', 20);
        if (p.totalWins >= 50 && !this.achievements['win50']) this.unlockAchievement('win50', 30);

        const totalMedals = m.mp.gold + m.mp.silver + m.mp.bronze +
                            m.eu.gold + m.eu.silver + m.eu.bronze +
                            m.wc.gold + m.wc.silver + m.wc.bronze +
                            m.olympic.gold + m.olympic.silver + m.olympic.bronze;

        if (totalMedals >= 10 && !this.achievements['medals10']) this.unlockAchievement('medals10', 20);
        if (totalMedals >= 30 && !this.achievements['medals30']) this.unlockAchievement('medals30', 30);
        if (totalMedals >= 50 && !this.achievements['medals50']) this.unlockAchievement('medals50', 40);

        if (m.mp.gold + m.mp.silver + m.mp.bronze > 0 && !this.achievements['mpMedal']) this.unlockAchievement('mpMedal', 15);
        if (m.mp.gold > 0 && !this.achievements['mpGold']) this.unlockAchievement('mpGold', 20);
        if (m.eu.gold + m.eu.silver + m.eu.bronze > 0 && !this.achievements['euMedal']) this.unlockAchievement('euMedal', 20);
        if (m.eu.gold > 0 && !this.achievements['euGold']) this.unlockAchievement('euGold', 25);
        if (m.wc.gold + m.wc.silver + m.wc.bronze > 0 && !this.achievements['wcMedal']) this.unlockAchievement('wcMedal', 25);
        if (m.wc.gold > 0 && !this.achievements['wcGold']) this.unlockAchievement('wcGold', 30);
        if (m.olympic.gold + m.olympic.silver + m.olympic.bronze > 0 && !this.achievements['ioMedal']) this.unlockAchievement('ioMedal', 30);
        if (m.olympic.gold > 0 && !this.achievements['ioGold']) this.unlockAchievement('ioGold', 40);

        if (m.mp.gold > 0 && m.eu.gold > 0 && m.wc.gold > 0 && m.olympic.gold > 0 && !this.achievements['allGold']) {
            this.unlockAchievement('allGold', 50);
        }

        if (this.season.year >= 10 && !this.achievements['seasons10']) this.unlockAchievement('seasons10', 15);
        if (this.season.year >= 20 && !this.achievements['seasons20']) this.unlockAchievement('seasons20', 25);
        if (p.trainingsCount >= 100 && !this.achievements['train100']) this.unlockAchievement('train100', 10);
        if (p.trainingsCount >= 500 && !this.achievements['train500']) this.unlockAchievement('train500', 20);
        if (p.totalSpent >= 100000 && !this.achievements['spent100k']) this.unlockAchievement('spent100k', 15);
        if (p.totalSpent >= 1000000 && !this.achievements['spent1M']) this.unlockAchievement('spent1M', 30);

        const maxStat = Math.max(p.speed, p.strength, p.technique);
        if (maxStat >= 50 && !this.achievements['stat50']) this.unlockAchievement('stat50', 15);
        if (maxStat >= 70 && !this.achievements['stat70']) this.unlockAchievement('stat70', 20);
        if (maxStat >= 90 && !this.achievements['stat90']) this.unlockAchievement('stat90', 25);
        if (maxStat >= 110 && !this.achievements['stat110']) this.unlockAchievement('stat110', 30);

        if (p.record >= 8.5 && !this.achievements['record8_5']) this.unlockAchievement('record8_5', 25);
    }

    // ===== Medale i awanse =====
    checkMedalAchievements() {
        if (this.player.record >= 7.0) this.player.achievements.mp = true;
        if (this.player.record >= 7.9) this.player.achievements.eu = true;
        if (this.player.record >= 8.2) this.player.achievements.wc = true;
        if (this.player.record >= 8.2 && this.season.year % 4 === 0) this.player.achievements.olympic = true;
    }

    checkLeaguePromotion() {
        const oldLeague = this.player.league;
        if (this.player.league === 5 && this.player.record >= 6.5) {
            this.player.league = 4;
        } else if (this.player.league === 4 && this.player.record >= 7.0) {
            this.player.league = 3;
        } else if (this.player.league === 3 && this.player.record >= 7.5) {
            this.player.league = 2;
        } else if (this.player.league === 2 && this.player.record >= 8.0) {
            this.player.league = 1;
        }
        if (this.player.league !== oldLeague) {
            alert(`🏆 Awans! Jesteś teraz w lidze ${this.player.league}. Gratulacje!`);
            this.updateUI();
        }
    }

    // ===== Zawody ligowe =====
    runCompetition() {
        const rivalsCount = 19;
        const leagueRanges = this.config.leagueRanges;
        const range = leagueRanges[this.player.league] || [5.0, 7.0];
        let rivals = [];
        for (let i = 0; i < rivalsCount; i++) {
            let r = range[0] + Math.random() * (range[1] - range[0]);
            rivals.push(r);
        }
        let myResultObj = this.generateJumpWithWind(false, true, null, 'league');
        let myResult = myResultObj.jump;
        if (this.season.campBonus && this.season.campBonus.type === 'meet') {
            myResult += 0.10 * this.getHotelBonus();
            this.season.campBonus = null;
        }
        let bestMy = Math.max(myResult, this.generateJumpWithWind(false, true, null, 'league').jump, this.generateJumpWithWind(false, true, null, 'league').jump);
        if (bestMy > this.player.bestThisSeason) this.player.bestThisSeason = bestMy;

        let bestRivals = rivals.map(r => {
            let wind = this.generateWind('league');
            let jump = r + wind * 0.1;
            return Math.max(jump, jump + 0.1 * Math.random(), jump - 0.05 * Math.random());
        });

        let all = [bestMy, ...bestRivals];
        all.sort((a, b) => b - a);
        let position = all.indexOf(bestMy) + 1;

        if (position === 1) this.player.totalWins++;

        let stadiumMultiplier = 1 + (this.club.stadiumLevel - 1) * 0.01;
        let prize = 0;
        if (this.player.league === 5) prize = 100 + (20 - position) * 10;
        else if (this.player.league === 4) prize = 300 + (20 - position) * 15;
        else if (this.player.league === 3) prize = 600 + (20 - position) * 20;
        else if (this.player.league === 2) prize = 1000 + (20 - position) * 50;
        else if (this.player.league === 1) prize = 3000 + (20 - position) * 100;
        
        let prizeMultiplier = 1;
        if (this.permanentBonuses.prizeBoost) prizeMultiplier *= 1.05;
        prize = Math.max(0, prize) * stadiumMultiplier * prizeMultiplier;
        this.player.money += prize;

        if (bestMy > this.player.record) {
            this.player.record = bestMy;
            this.checkMedalAchievements();
            this.checkLeaguePromotion();
        }

        document.getElementById('comp-details').innerHTML = `<div>🏅 Twoje miejsce: ${position}</div><div>📏 wynik: ${bestMy.toFixed(2)} m</div>`;
        document.getElementById('comp-result').innerHTML = `💰 Nagroda: ${Math.floor(prize)}$`;
        document.getElementById('wind-info-comp').innerHTML = `🌬️ Wiatr w zawodach: ${myResultObj.wind.toFixed(1)} m/s (wpływ na skok)`;

        if (this.season.phase === 'competition') {
            this.season.compMeetsLeft--;
        }
        this.checkAllAchievements();
        this.saveGame();
        this.updateUI();
    }

    // ===== Mistrzostwa =====
    getRandomAthleteNameAndFlag(type) {
        if (type === 'mp') {
            let country = countries.pl;
            let name = country.names[Math.floor(Math.random() * country.names.length)];
            return { name, flag: country.flag };
        } else if (type === 'eu') {
            let euroCountries = ['de', 'fr', 'it', 'es', 'uk', 'se', 'no', 'fi', 'nl'];
            let countryCode = euroCountries[Math.floor(Math.random() * euroCountries.length)];
            let country = countries[countryCode];
            let name = country.names[Math.floor(Math.random() * country.names.length)];
            return { name, flag: country.flag };
        } else {
            let worldCountries = ['de', 'fr', 'it', 'es', 'uk', 'se', 'no', 'fi', 'nl', 'us', 'cn', 'jp', 'br', 'au', 'za', 'ru', 'in'];
            let countryCode = worldCountries[Math.floor(Math.random() * worldCountries.length)];
            let country = countries[countryCode];
            let name = country.names[Math.floor(Math.random() * country.names.length)];
            return { name, flag: country.flag };
        }
    }

    startChampionship(type) {
        const ranges = this.config.championshipRanges;
        let r = ranges[type] || [7.0, 8.5];
        let athletes = [];
        for (let i = 0; i < 20; i++) {
            let basePotential = r[0] + Math.random() * (r[1] - r[0]);
            let athleteData;
            if (i === 0) {
                athleteData = { name: this.player.firstName + ' ' + this.player.lastName, flag: '🇵🇱' };
            } else {
                athleteData = this.getRandomAthleteNameAndFlag(type);
            }
            athletes.push({
                name: athleteData.name,
                flag: athleteData.flag,
                potential: basePotential,
                results: [],
                best: 0,
                isPlayer: (i === 0)
            });
        }

        this.currentChamp = {
            type: type,
            athletes: athletes,
            round: 'qual',
            attempt: 0,
            finalAttempt: 0,
            finalists: [],
        };

        if (type === 'olympic' && this.permanentBonuses.olympicAutoCamp && !this.season.campBonus) {
            this.season.campBonus = { type: 'meet', value: 0.1 };
            alert('🥇 Automatyczny obóz przed IO: +10 cm do wyniku!');
        }

        this.showChampUI();
        this.showScreen('championship-screen');
    }

    showChampUI() {
        let title = '';
        if (this.currentChamp.type === 'mp') title = '🇵🇱 MISTRZOSTWA POLSKI';
        if (this.currentChamp.type === 'eu') title = '🇪🇺 MISTRZOSTWA EUROPY';
        if (this.currentChamp.type === 'wc') title = '🌍 MISTRZOSTWA ŚWIATA';
        if (this.currentChamp.type === 'olympic') title = '🥇 IGRZYSKA OLIMPIJSKIE';
        document.getElementById('champ-title').innerHTML = title;

        let sortedAthletes = [...this.currentChamp.athletes].sort((a, b) => b.best - a.best);
        let listHtml = '';
        sortedAthletes.forEach((a, idx) => {
            let bestText = a.best > 0 ? a.best.toFixed(2) + 'm' : '--';
            let mark = a.isPlayer ? '👉 ' : '';
            listHtml += `<div class="athlete-row"><span>${idx + 1}. ${mark}<span class="flag-icon">${a.flag}</span>${a.name}</span><span>${bestText}</span></div>`;
        });
        document.getElementById('champ-list').innerHTML = listHtml;

        let roundText = this.currentChamp.round === 'qual' ? 'eliminacje' : 'finał';
        let attemptNr = this.currentChamp.round === 'qual' ? (this.currentChamp.attempt + 1) : (this.currentChamp.finalAttempt + 1);
        document.getElementById('champ-round').innerText = roundText;
        document.getElementById('champ-attempt-nr').innerText = attemptNr + '/3';
        document.getElementById('wind-info').innerText = '?';
    }

    makeAllJumps() {
        // Zabezpieczenie przed wielokrotnym kliknięciem – przycisk został zablokowany w evencie, ale odblokujemy po zakończeniu
        if (this.currentChamp.round === 'qual' && this.currentChamp.attempt >= 3) {
            let sorted = [...this.currentChamp.athletes].map((a, idx) => ({ idx, best: a.best })).sort((x, y) => y.best - x.best);
            let finalistIndices = sorted.slice(0, 8).map(s => s.idx);
            this.currentChamp.finalists = finalistIndices;
            this.currentChamp.round = 'final';
            this.currentChamp.finalAttempt = 0;
            this.showChampUI();
            document.getElementById('champ-jump-btn').disabled = false; // odblokuj przycisk
            return;
        }
        if (this.currentChamp.round === 'final' && this.currentChamp.finalAttempt >= 3) {
            this.finishChampionship();
            document.getElementById('champ-jump-btn').disabled = false; // odblokuj przycisk (w finish też może być potrzebne)
            return;
        }

        let athletesToJump = this.currentChamp.round === 'qual'
            ? this.currentChamp.athletes
            : this.currentChamp.athletes.filter((_, idx) => this.currentChamp.finalists.includes(idx));

        let windInfo = '';
        athletesToJump.forEach(a => {
            let result;
            if (a.isPlayer) {
                result = this.generateJumpWithWind(false, true, null, this.currentChamp.type);
            } else {
                result = this.generateJumpWithWind(false, false, a.potential, this.currentChamp.type);
            }
            a.results.push(result.jump);
            if (result.jump > a.best) a.best = result.jump;
            if (a.isPlayer) windInfo = `🌬️ ${result.wind > 0 ? '+' : ''}${result.wind.toFixed(1)} m/s`;
        });

        if (this.currentChamp.round === 'qual') {
            this.currentChamp.attempt++;
        } else {
            this.currentChamp.finalAttempt++;
        }

        let sortedAthletes = [...this.currentChamp.athletes].sort((a, b) => b.best - a.best);
        let listHtml = '';
        sortedAthletes.forEach((a, idx) => {
            let bestText = a.best > 0 ? a.best.toFixed(2) + 'm' : '--';
            let mark = a.isPlayer ? '👉 ' : '';
            listHtml += `<div class="athlete-row"><span>${idx + 1}. ${mark}<span class="flag-icon">${a.flag}</span>${a.name}</span><span>${bestText}</span></div>`;
        });
        document.getElementById('champ-list').innerHTML = listHtml;

        let roundText = this.currentChamp.round === 'qual' ? 'eliminacje' : 'finał';
        let attemptNr = this.currentChamp.round === 'qual' ? (this.currentChamp.attempt + 1) : (this.currentChamp.finalAttempt + 1);
        document.getElementById('champ-round').innerText = roundText;
        document.getElementById('champ-attempt-nr').innerText = attemptNr + '/3';
        document.getElementById('wind-info').innerText = windInfo || 'brak wiatru';

        let playerAthlete = this.currentChamp.athletes.find(a => a.isPlayer);
        let lastJump = playerAthlete.results.length > 0 ? playerAthlete.results[playerAthlete.results.length - 1] : null;
        if (lastJump !== null) {
            let jumpText = lastJump === 0 ? 'X (spalony)' : lastJump.toFixed(2) + ' m';
            document.getElementById('champ-last-jump').innerHTML = `Twój ostatni skok: ${jumpText}`;
        }

        // Jeśli po tej serii nie przechodzimy automatycznie do kolejnej fazy, odblokuj przycisk
        if (!(this.currentChamp.round === 'qual' && this.currentChamp.attempt >= 3) &&
            !(this.currentChamp.round === 'final' && this.currentChamp.finalAttempt >= 3)) {
            document.getElementById('champ-jump-btn').disabled = false;
        } else {
            // Jeśli za chwilę nastąpi automatyczne przejście, zablokuj przycisk – ale to zrobimy w setTimeout
            // W przypadku automatycznego przejścia, przycisk zostanie odblokowany po zakończeniu nowej rundy.
            // Możemy go zablokować na czas przejścia:
            document.getElementById('champ-jump-btn').disabled = true;
            if (this.currentChamp.round === 'qual' && this.currentChamp.attempt >= 3) {
                setTimeout(() => { this.makeAllJumps(); }, 200);
            }
            if (this.currentChamp.round === 'final' && this.currentChamp.finalAttempt >= 3) {
                setTimeout(() => { this.finishChampionship(); }, 200);
            }
        }
    }

    finishChampionship() {
        let athletes = this.currentChamp.athletes;
        athletes.sort((a, b) => b.best - a.best);
        let myPosition = athletes.findIndex(a => a.isPlayer) + 1;
        let type = this.currentChamp.type;

        if (myPosition === 1) {
            this.medalsDetail[type].gold++;
        } else if (myPosition === 2) {
            this.medalsDetail[type].silver++;
        } else if (myPosition === 3) {
            this.medalsDetail[type].bronze++;
        }

        let basePrize = 0;
        if (type === 'mp') basePrize = 1000 + (20 - myPosition) * 50;
        else if (type === 'eu') basePrize = 2000 + (20 - myPosition) * 100;
        else if (type === 'wc') basePrize = 6000 + (20 - myPosition) * 200;
        else if (type === 'olympic') basePrize = 9000 + (20 - myPosition) * 300;

        basePrize *= 2;
        let stadiumMultiplier = 1 + (this.club.stadiumLevel - 1) * 0.01;
        let prizeMultiplier = 1;
        if (this.permanentBonuses.prizeBoost) prizeMultiplier *= 1.05;
        this.player.money += basePrize * stadiumMultiplier * prizeMultiplier;

        let bestJump = athletes.find(a => a.isPlayer).best;
        if (bestJump > this.player.record) {
            this.player.record = bestJump;
            this.checkMedalAchievements();
            this.checkLeaguePromotion();
        }

        alert(`Mistrzostwa zakończone! Twoje miejsce: ${myPosition}. Nagroda: ${Math.floor(basePrize * stadiumMultiplier * prizeMultiplier)}$`);
        this.checkAllAchievements();
        this.saveGame();

        if (this.season.championshipQueue.length > 0) {
            let nextType = this.season.championshipQueue.shift();
            this.startChampionship(nextType);
        } else {
            this.player.age++;
            this.season.phase = 'preparation';
            this.season.prepTrainLeft = 4;
            this.season.prepCampLeft = 2;
            this.season.campBonus = null;
            this.season.year++;
            this.player.money += this.club.hqLevel * 1000;
            this.showScreen('main-menu');
            this.updateUI();
        }
    }

    // ===== Zapisywanie historii kariery =====
    saveCareerToHistory() {
        const careerData = {
            record: this.player.record,
            medalBonus: this.getBonusPointsFromMedals()
        };
        const storageKey = this.config.name + 'History';
        let history = JSON.parse(localStorage.getItem(storageKey)) || [];
        
        history.push(careerData);
        
        // Sortuj malejąco według rekordu (najlepsze wyniki na górze)
        history.sort((a, b) => b.record - a.record);
        
        // Zachowaj tylko 5 najlepszych
        if (history.length > 5) history = history.slice(0, 5);
        
        localStorage.setItem(storageKey, JSON.stringify(history));
    }

    // ===== Trening =====
    performTraining() {
        if (this.season.phase === 'preparation' && this.season.prepTrainLeft <= 0) {
            alert('Nie masz już treningów w fazie przygotowawczej.');
            return;
        }
        if (this.season.phase === 'competition' && this.season.compTrainLeft <= 0) {
            alert('Nie masz już treningów w fazie startowej.');
            return;
        }
        if (this.season.phase === 'championship') {
            alert('W sezonie mistrzowskim nie trenujesz.');
            return;
        }

        let total = this.trainingAlloc.spd + this.trainingAlloc.str + this.trainingAlloc.tec;
        let maxSum = this.getMaxEnergySum();
        if (total > maxSum + 0.1) { alert(`Suma energii nie może przekraczać ${maxSum}%`); return; }
        if (total === 0) { alert('Musisz przeznaczyć choć trochę energii'); return; }

        let spdEffBase = 1 + (this.upgrades.speedLevel - 1) * 0.01 + (this.upgrades.versatileLevel - 1) * 0.01;
        let strEffBase = 1 + (this.upgrades.strengthLevel - 1) * 0.01 + (this.upgrades.versatileLevel - 1) * 0.01;
        let tecEffBase = 1 + (this.upgrades.techLevel - 1) * 0.01 + (this.upgrades.versatileLevel - 1) * 0.01;

        let trainingBoost = this.permanentBonuses.trainingBoost ? 1.1 : 1.0;

        let spdPenalty = this.getTrainingEfficiency(this.player.speed);
        let strPenalty = this.getTrainingEfficiency(this.player.strength);
        let tecPenalty = this.getTrainingEfficiency(this.player.technique);

        let gainSpd = (this.trainingAlloc.spd * 0.04) * spdEffBase * spdPenalty * trainingBoost;
        let gainStr = (this.trainingAlloc.str * 0.04) * strEffBase * strPenalty * trainingBoost;
        let gainTec = (this.trainingAlloc.tec * 0.04) * tecEffBase * tecPenalty * trainingBoost;

        if (this.season.campBonus && this.season.campBonus.type === 'train') {
            gainSpd *= 1.2 * this.getHotelBonus();
            gainStr *= 1.2 * this.getHotelBonus();
            gainTec *= 1.2 * this.getHotelBonus();
            this.season.campBonus = null;
        }

        let injuryMessage = '';
        if (total > 100) {
            let risk = (total - 100) * 2;
            if (Math.random() * 100 < risk) {
                let rand = Math.random();
                let injuryType;
                if (rand < 0.5) injuryType = 'lekka';
                else if (rand < 0.85) injuryType = 'średnia';
                else injuryType = 'ciężka';
                let multiplier;
                switch (injuryType) {
                    case 'lekka': multiplier = 0.95; injuryMessage = 'Lekka kontuzja! -5% statystyk.'; break;
                    case 'średnia': multiplier = 0.90; injuryMessage = 'Średnia kontuzja! -10% statystyk.'; break;
                    case 'ciężka': multiplier = 0.80; injuryMessage = 'Ciężka kontuzja! -20% statystyk.'; break;
                }
                this.player.speed *= multiplier;
                this.player.strength *= multiplier;
                this.player.technique *= multiplier;
            }
        }

        this.player.speed += gainSpd;
        this.player.strength += gainStr;
        this.player.technique += gainTec;
        this.player.trainingsCount++;

        let deltaFatigue = total - 90;
        let regenBonus = Math.min(this.club.regenLevel - 1, 10);
        deltaFatigue = Math.max(deltaFatigue - regenBonus, -30);

        this.player.fatigue = Math.min(100, Math.max(0, this.player.fatigue + deltaFatigue));

        if (this.season.phase === 'preparation') {
            this.season.prepTrainLeft--;
        } else {
            this.season.compTrainLeft--;
        }

        this.checkAllAchievements();
        this.saveGame();
        this.updateUI();
        let msg = `Trening zakończony. +${gainSpd.toFixed(2)} ⚡, +${gainStr.toFixed(2)} 💪, +${gainTec.toFixed(2)} 📐. Zmęczenie zmieniło się o ${deltaFatigue > 0 ? '+' : ''}${deltaFatigue.toFixed(1)}%.`;
        if (injuryMessage) msg += ' ' + injuryMessage;
        alert(msg);
    }

    // ===== Fazy sezonu =====
    nextPhase() {
        if (this.player.age >= 35) {
            alert(`Twój zawodnik kończy karierę (35 lat). To była kariera nr ${this.careerCount}.`);
            
            // Zapisz historię
            this.saveCareerToHistory();
            
            // Zwiększ licznik karier
            this.careerCount++;
            
            // Jeśli to już 6. kariera (czyli po 5 pełnych), resetujemy grę
            if (this.careerCount > 5) {
                alert('Osiągnięto 5 karier! Rozpoczynamy grę od nowa, ale rekordy pozostają.');
                this.resetFullGame();
                return;
            }
            
            // Kontynuuj tworzenie nowego zawodnika (istniejący kod)
            let startPkt = this.getStartPoints();
            let startAge = this.permanentBonuses.startAge19 ? 19 : 20;
            this.player = {
                firstName: 'Nowy',
                lastName: 'Zawodnik',
                age: startAge,
                speed: 1,
                strength: 1,
                technique: 1,
                money: this.player.money,
                record: 0,
                fatigue: 0,
                achievements: { mp: false, eu: false, wc: false, olympic: false },
                league: 5,
                lastResult: 0,
                bestThisSeason: 0,
                nick: this.player.nick,
                totalWins: 0,
                trainingsCount: 0,
                totalSpent: this.player.totalSpent
            };
            this.season = {
                phase: 'preparation',
                prepTrainLeft: 4,
                prepCampLeft: 2,
                compTrainLeft: 2,
                compMeetsLeft: 5,
                compCampLeft: 2,
                campBonus: null,
                year: 1,
                championshipQueue: []
            };
            this.creationState.spd = 1;
            this.creationState.str = 1;
            this.creationState.tec = 1;
            this.creationState.points = startPkt;
            document.getElementById('points-total').innerText = startPkt;
            document.getElementById('points-left').innerText = startPkt;
            document.getElementById('first-name').value = 'Michał';
            document.getElementById('last-name').value = 'Kowalski';
            document.getElementById('spd-val').innerText = 1;
            document.getElementById('str-val').innerText = 1;
            document.getElementById('tec-val').innerText = 1;
            this.saveGame();
            this.updateUI();
            this.showScreen('create-screen');
            return;
        }

        if (this.season.phase === 'preparation') {
            if (this.season.prepTrainLeft > 0 || this.season.prepCampLeft > 0) {
                if (!confirm('Masz niewykorzystane treningi/obozy. Czy na pewno przejść dalej?')) return;
            }
            this.season.phase = 'competition';
            this.season.compTrainLeft = 2;
            this.season.compMeetsLeft = 5;
            this.season.compCampLeft = 2; // usunięto extraCompCamp
            this.season.campBonus = null;
            this.player.money += this.club.hqLevel * 1000;
            this.player.bestThisSeason = 0;
        }
        else if (this.season.phase === 'competition') {
            let leagueMin = {
                5: 4.8,
                4: 6.3,
                3: 6.9,
                2: 7.4,
                1: 7.9
            };
            if (this.player.bestThisSeason < leagueMin[this.player.league] && this.player.league < 5) {
                this.player.league++;
                alert(`Słabe wyniki w sezonie! Spadasz do ligi ${this.player.league}.`);
            }

            let queue = [];
            if (this.player.bestThisSeason >= 6.9) queue.push('mp');
            if (this.player.bestThisSeason >= 7.9) {
                if (this.player.age === 23 || this.player.age === 27 || this.player.age === 31) {
                    if (this.player.bestThisSeason >= 8.2) queue.push('olympic');
                } else if (this.player.age % 2 === 0) {
                    if (this.player.bestThisSeason >= 8.2) queue.push('wc');
                } else {
                    queue.push('eu');
                }
            }

            if (queue.length > 0) {
                this.season.phase = 'championship';
                this.season.championshipQueue = queue;
                alert(`Rozpoczynasz sezon mistrzowski! Kwalifikacje: ${queue.join(', ')}`);
                this.startChampionship(queue[0]);
                this.season.championshipQueue = queue.slice(1);
                return;
            } else {
                this.player.age++;
                this.season.phase = 'preparation';
                this.season.prepTrainLeft = 4;
                this.season.prepCampLeft = 2;
                this.season.campBonus = null;
                this.season.year++;
                this.player.money += this.club.hqLevel * 1000;
            }
        }
        this.checkAllAchievements();
        this.saveGame();
        this.updateUI();
        this.showScreen('main-menu');
    }

    // ===== Obozy =====
    useCamp(type) {
        if (type === 'prep' && this.season.prepCampLeft > 0) {
            this.season.campBonus = { type: 'train', value: 0.2 };
            this.season.prepCampLeft--;
        } else if (type === 'comp' && this.season.compCampLeft > 0) {
            this.season.campBonus = { type: 'meet', value: 0.1 };
            this.season.compCampLeft--;
        } else {
            alert('Brak obozów tego typu');
            return;
        }
        this.saveGame();
        this.updateUI();
        alert('Obóz zorganizowany! Bonus aktywowany.');
    }

    // ===== Aktualizacja UI =====
    updateUI() {
        document.getElementById('money-display').innerText = Math.floor(this.player.money) + '$';
        // Statystyki z bonusem 5% na zielono
        let spdText = this.player.speed.toFixed(1);
        let strText = this.player.strength.toFixed(1);
        let tecText = this.player.technique.toFixed(1);
        if (this.permanentBonuses.statMultiplier) {
            spdText += ' <span class="bonus-active">+5%</span>';
            strText += ' <span class="bonus-active">+5%</span>';
            tecText += ' <span class="bonus-active">+5%</span>';
        }
        document.getElementById('stat-spd').innerHTML = spdText;
        document.getElementById('stat-str').innerHTML = strText;
        document.getElementById('stat-tec').innerHTML = tecText;

        document.getElementById('fatigue-value').innerText = this.player.fatigue.toFixed(0);
        document.getElementById('fatigue-bar').style.width = Math.min(this.player.fatigue, 100) + '%';
        document.getElementById('record-display').innerText = this.player.record.toFixed(2);
        document.getElementById('player-name-display').innerText = this.player.firstName + ' ' + this.player.lastName + ' · ' + this.player.age;

        let phaseText = this.season.phase === 'preparation' ? 'Przygotowawczy' : (this.season.phase === 'competition' ? 'Startowy' : '🏆 Mistrzowski');
        let actions = '';
        if (this.season.phase === 'preparation') {
            actions = `${this.season.prepTrainLeft}T / ${this.season.prepCampLeft}O`;
        } else if (this.season.phase === 'competition') {
            actions = `${this.season.compTrainLeft}T / ${this.season.compMeetsLeft}Z / ${this.season.compCampLeft}Ob`;
        } else {
            actions = 'mistrzostwa';
        }
        document.getElementById('season-phase').innerText = phaseText;
        document.getElementById('phase-actions').innerText = actions;
        document.getElementById('camp-count').innerText = `Prep:${this.season.prepCampLeft}/4 Comp:${this.season.compCampLeft}/2`;

        let campBonusText = 'brak';
        if (this.season.campBonus) {
            campBonusText = this.season.campBonus.type === 'train' ? '+20% trening' : '+10cm zawody';
        }
        document.getElementById('camp-bonus').innerText = campBonusText;

        document.getElementById('league-display').innerText = this.player.league;

        document.getElementById('mp-ach').innerText = this.player.achievements.mp ? '✅' : 'brak';
        document.getElementById('eu-ach').innerText = this.player.achievements.eu ? '✅' : 'brak';
        document.getElementById('world-ach').innerText = this.player.achievements.wc ? '✅' : 'brak';
        document.getElementById('olympic-ach').innerText = this.player.achievements.olympic ? '✅' : 'brak';

        document.getElementById('mp-gold').innerText = this.medalsDetail.mp.gold;
        document.getElementById('mp-silver').innerText = this.medalsDetail.mp.silver;
        document.getElementById('mp-bronze').innerText = this.medalsDetail.mp.bronze;
        document.getElementById('eu-gold').innerText = this.medalsDetail.eu.gold;
        document.getElementById('eu-silver').innerText = this.medalsDetail.eu.silver;
        document.getElementById('eu-bronze').innerText = this.medalsDetail.eu.bronze;
        document.getElementById('wc-gold').innerText = this.medalsDetail.wc.gold;
        document.getElementById('wc-silver').innerText = this.medalsDetail.wc.silver;
        document.getElementById('wc-bronze').innerText = this.medalsDetail.wc.bronze;
        document.getElementById('io-gold').innerText = this.medalsDetail.olympic.gold;
        document.getElementById('io-silver').innerText = this.medalsDetail.olympic.silver;
        document.getElementById('io-bronze').innerText = this.medalsDetail.olympic.bronze;

        document.getElementById('achievement-bonus').innerText = this.getBonusPointsFromMedals();

        document.getElementById('center-money').innerText = Math.floor(this.player.money) + '$';
        document.getElementById('lvl-spd').innerText = this.upgrades.speedLevel;
        document.getElementById('lvl-str').innerText = this.upgrades.strengthLevel;
        document.getElementById('lvl-tec').innerText = this.upgrades.techLevel;

        function discountedCost(base, level, eff) {
            let divisor = 2 * eff;
            return Math.max(1, Math.floor(base / divisor));
        }
        let baseSpd = 100 * Math.pow(2, this.upgrades.speedLevel - 1);
        document.getElementById('cost-spd').innerText = discountedCost(baseSpd, this.upgrades.speedLevel, this.upgrades.efficiencyLevel) + '$';
        let baseStr = 100 * Math.pow(2, this.upgrades.strengthLevel - 1);
        document.getElementById('cost-str').innerText = discountedCost(baseStr, this.upgrades.strengthLevel, this.upgrades.efficiencyLevel) + '$';
        let baseTec = 100 * Math.pow(2, this.upgrades.techLevel - 1);
        document.getElementById('cost-tec').innerText = discountedCost(baseTec, this.upgrades.techLevel, this.upgrades.efficiencyLevel) + '$';

        if (this.upgrades.speedLevel >= 5 && this.upgrades.strengthLevel >= 5 && this.upgrades.techLevel >= 5) {
            document.getElementById('versatile-row').style.display = 'block';
            document.getElementById('lvl-vers').innerText = this.upgrades.versatileLevel;
            document.getElementById('cost-vers').innerText = 500 * Math.pow(2, this.upgrades.versatileLevel - 1) + '$';
        } else {
            document.getElementById('versatile-row').style.display = 'none';
        }

        if (this.upgrades.versatileLevel >= 8) {
            document.getElementById('efficiency-row').style.display = 'block';
            document.getElementById('lvl-eff').innerText = this.upgrades.efficiencyLevel;
            document.getElementById('cost-eff').innerText = 1000 * Math.pow(2.5, this.upgrades.efficiencyLevel - 1) + '$';
        } else {
            document.getElementById('efficiency-row').style.display = 'none';
        }

        if (this.upgrades.speedLevel >= 15 && this.upgrades.strengthLevel >= 15 && this.upgrades.techLevel >= 15) {
            document.getElementById('supercomp-row').style.display = 'block';
            document.getElementById('lvl-super').innerText = this.upgrades.supercompLevel;
            document.getElementById('cost-super').innerText = 5000 * Math.pow(1.5, this.upgrades.supercompLevel - 1) + '$';
        } else {
            document.getElementById('supercomp-row').style.display = 'none';
        }

        if (this.permanentBonuses.specializationUnlocked) {
            document.getElementById('specialization-row').style.display = 'block';
            document.getElementById('lvl-spec').innerText = this.permanentBonuses.specializationLevel;
            let specCost = 5000 * Math.pow(2, this.permanentBonuses.specializationLevel) + '$';
            document.getElementById('cost-spec').innerText = specCost;
        } else {
            document.getElementById('specialization-row').style.display = 'none';
        }

        document.getElementById('club-money').innerText = Math.floor(this.player.money) + '$';
        document.getElementById('club-lvl').innerText = this.club.hqLevel;
        let hqCost = 1000 + (this.club.hqLevel - 1) * 500;
        document.getElementById('hq-cost').innerText = hqCost + '$';
        document.getElementById('stadium-lvl').innerText = this.club.stadiumLevel;
        let stadiumCost = Math.floor(1000 * Math.pow(1.1, this.club.stadiumLevel - 1));
        document.getElementById('stadium-cost').innerText = stadiumCost + '$';
        document.getElementById('regen-lvl').innerText = this.club.regenLevel;
        let regenCost = 1000 * Math.pow(2, this.club.regenLevel - 1);
        document.getElementById('regen-cost').innerText = regenCost + '$';

        document.getElementById('scout-lvl').innerText = this.club.scoutLevel;
        let scoutCost = 100 * Math.pow(1.5, this.club.scoutLevel - 1);
        document.getElementById('scout-cost').innerText = Math.floor(scoutCost) + '$';

        let hotelLevelText = this.club.hotelLevel;
        if (this.permanentBonuses.hotelBonusLevels > 0) {
            hotelLevelText += ' <span class="bonus-active">(+3)</span>';
        }
        document.getElementById('hotel-lvl').innerHTML = hotelLevelText;
        let hotelCost = 10000 * Math.pow(1.75, this.club.hotelLevel - 1);
        document.getElementById('hotel-cost').innerText = Math.floor(hotelCost) + '$';

        document.getElementById('prep-camp-left').innerText = this.season.prepCampLeft;
        document.getElementById('comp-camp-left').innerText = this.season.compCampLeft;

        let maxSum = this.getMaxEnergySum();
        document.getElementById('max-energy').innerText = maxSum;
        document.getElementById('max-sum').innerText = maxSum;
        this.updateInjuryRisk();
    }

    updateInjuryRisk() {
        let total = this.trainingAlloc.spd + this.trainingAlloc.str + this.trainingAlloc.tec;
        let maxSum = this.getMaxEnergySum();
        if (total > 100) {
            let risk = (total - 100) * 2;
            document.getElementById('injury-risk').innerHTML = `⚠️ Ryzyko kontuzji: ${risk.toFixed(0)}%`;
        } else {
            document.getElementById('injury-risk').innerHTML = '';
        }
    }

    updateCreateUI() {
        document.getElementById('spd-val').innerText = this.creationState.spd;
        document.getElementById('str-val').innerText = this.creationState.str;
        document.getElementById('tec-val').innerText = this.creationState.tec;
        document.getElementById('points-left').innerText = this.creationState.points;
    }

    // ===== Ekrany =====
    showScreen(screenId) {
        const screens = ['start-screen', 'create-screen', 'main-menu', 'training-screen', 'center-screen', 'club-screen', 'records-screen', 'achievements-screen', 'bonuses-screen', 'competition-screen', 'championship-screen'];
        screens.forEach(id => document.getElementById(id).classList.remove('active'));
        document.getElementById(screenId).classList.add('active');
        if (screenId === 'main-menu') this.updateUI();
        if (screenId === 'center-screen' || screenId === 'club-screen' || screenId === 'records-screen') this.updateUI();
        if (screenId === 'achievements-screen') this.renderAchievements();
        if (screenId === 'bonuses-screen') this.renderBonuses();
    }

    renderAchievements() {
        const list = document.getElementById('achievements-list');
        const glorySpan = document.getElementById('glory-points');
        glorySpan.innerText = this.gloryPoints;

        let html = '';
        achievementList.forEach(a => {
            let unlocked = this.achievements[a.id] ? '✅' : '❌';
            html += `<div class="achievement-item">
                <span class="achievement-name">${unlocked} ${a.desc}</span>
                <span class="achievement-points">${a.pts} pkt</span>
            </div>`;
        });
        list.innerHTML = html;
    }

    renderBonuses() {
        const container = document.getElementById('bonuses-list');
        const glorySpan = document.getElementById('bonus-glory-points');
        if (glorySpan) glorySpan.innerText = this.gloryPoints;

        let html = '';
        availableBonuses.forEach(b => {
            let isOwned = false;
            if (b.id === 'trainingBoost') isOwned = this.permanentBonuses.trainingBoost;
            else if (b.id === 'prizeBoost') isOwned = this.permanentBonuses.prizeBoost;
            else if (b.id === 'startAge19') isOwned = this.permanentBonuses.startAge19;
            else if (b.id === 'hotelBonusLevels') isOwned = this.permanentBonuses.hotelBonusLevels > 0;
            else if (b.id === 'statMultiplier') isOwned = this.permanentBonuses.statMultiplier > 0;
            else if (b.id === 'olympicAutoCamp') isOwned = this.permanentBonuses.olympicAutoCamp;
            else if (b.id === 'specializationUnlock') isOwned = this.permanentBonuses.specializationUnlocked;

            let disabled = isOwned ? 'disabled' : '';
            let activeLabel = isOwned ? ' <span class="bonus-active">✅ Aktywny</span>' : '';

            html += `<div class="achievement-item">
                <span class="achievement-name">${b.name}${activeLabel}<br><small>${b.desc}</small></span>
                <button class="button-small" data-bonus-id="${b.id}" ${disabled}>Kup (${b.cost} pkt)</button>
            </div>`;
        });
        container.innerHTML = html;

        container.querySelectorAll('button[data-bonus-id]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                let bonusId = e.target.dataset.bonusId;
                this.buyPermanentBonus(bonusId);
            });
        });
    }

    buyPermanentBonus(bonusId) {
        let bonus = availableBonuses.find(b => b.id === bonusId);
        if (!bonus) return;
        if (this.gloryPoints < bonus.cost) { alert('Za mało punktów chwały!'); return; }

        let alreadyOwned = false;
        if (bonusId === 'trainingBoost') alreadyOwned = this.permanentBonuses.trainingBoost;
        else if (bonusId === 'prizeBoost') alreadyOwned = this.permanentBonuses.prizeBoost;
        else if (bonusId === 'startAge19') alreadyOwned = this.permanentBonuses.startAge19;
        else if (bonusId === 'hotelBonusLevels') alreadyOwned = this.permanentBonuses.hotelBonusLevels > 0;
        else if (bonusId === 'statMultiplier') alreadyOwned = this.permanentBonuses.statMultiplier > 0;
        else if (bonusId === 'olympicAutoCamp') alreadyOwned = this.permanentBonuses.olympicAutoCamp;
        else if (bonusId === 'specializationUnlock') alreadyOwned = this.permanentBonuses.specializationUnlocked;

        if (alreadyOwned) { alert('Ten bonus został już kupiony!'); return; }

        this.gloryPoints -= bonus.cost;

        switch (bonusId) {
            case 'trainingBoost': this.permanentBonuses.trainingBoost = true; break;
            case 'prizeBoost': this.permanentBonuses.prizeBoost = true; break;
            case 'startAge19': this.permanentBonuses.startAge19 = true; break;
            case 'hotelBonusLevels': this.permanentBonuses.hotelBonusLevels = 3; break;
            case 'statMultiplier': this.permanentBonuses.statMultiplier = 5; break;
            case 'olympicAutoCamp': this.permanentBonuses.olympicAutoCamp = true; break;
            case 'specializationUnlock': this.permanentBonuses.specializationUnlocked = true; break;
        }

        this.saveGame();
        this.renderBonuses();
        this.updateUI();
        alert(`Kupiłeś bonus: ${bonus.name}`);
    }

    // ===== Event Listeners =====
    initEventListeners() {
        // Tworzenie zawodnika
        document.getElementById('add-spd').addEventListener('click', () => {
            if (this.creationState.points <= 0) return;
            this.creationState.spd++;
            this.creationState.points--;
            this.updateCreateUI();
        });
        document.getElementById('add-str').addEventListener('click', () => {
            if (this.creationState.points <= 0) return;
            this.creationState.str++;
            this.creationState.points--;
            this.updateCreateUI();
        });
        document.getElementById('add-tec').addEventListener('click', () => {
            if (this.creationState.points <= 0) return;
            this.creationState.tec++;
            this.creationState.points--;
            this.updateCreateUI();
        });

        document.getElementById('finish-create').addEventListener('click', () => {
            if (this.creationState.points !== 0) { alert('Musisz rozdać wszystkie punkty!'); return; }
            this.player.speed = this.creationState.spd;
            this.player.strength = this.creationState.str;
            this.player.technique = this.creationState.tec;
            this.player.firstName = document.getElementById('first-name').value || 'Michał';
            this.player.lastName = document.getElementById('last-name').value || 'Kowalski';
            this.player.nick = document.getElementById('player-nick').value || 'Skoczek';
            this.player.age = this.permanentBonuses.startAge19 ? 19 : 20;
            this.player.record = this.generateJumpWithWind(true, true, null, 'league').jump;
            this.saveGame();
            this.updateUI();
            this.showScreen('main-menu');
        });

        // Nawigacja z menu
        document.querySelectorAll('[data-view]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                let view = e.target.dataset.view;
                if (view === 'training') this.showScreen('training-screen');
                if (view === 'center') this.showScreen('center-screen');
                if (view === 'club') this.showScreen('club-screen');
                if (view === 'records') this.showScreen('records-screen');
                if (view === 'achievements') this.showScreen('achievements-screen');
            });
        });

        // Suwaki treningu
        const updateSlidersInner = () => {
            let spd = parseInt(document.getElementById('range-spd').value);
            let str = parseInt(document.getElementById('range-str').value);
            let tec = parseInt(document.getElementById('range-tec').value);
            let sum = spd + str + tec;
            let maxSum = this.getMaxEnergySum();
            if (sum > maxSum) {
                let excess = sum - maxSum;
                if (spd >= str && spd >= tec) spd -= excess;
                else if (str >= spd && str >= tec) str -= excess;
                else tec -= excess;
                document.getElementById('range-spd').value = spd;
                document.getElementById('range-str').value = str;
                document.getElementById('range-tec').value = tec;
            }
            this.trainingAlloc = { spd, str, tec };
            document.getElementById('train-spd').innerText = spd;
            document.getElementById('train-str').innerText = str;
            document.getElementById('train-tec').innerText = tec;
            document.getElementById('train-sum').innerText = spd + str + tec;
            this.updateInjuryRisk();
        };

        document.getElementById('range-spd').addEventListener('input', updateSlidersInner);
        document.getElementById('range-str').addEventListener('input', updateSlidersInner);
        document.getElementById('range-tec').addEventListener('input', updateSlidersInner);

        // Profile treningowe
        document.getElementById('save-profile1').addEventListener('click', () => {
            this.savedProfiles[0] = { ...this.trainingAlloc };
            alert('Zapisano Profil 1');
        });
        document.getElementById('save-profile2').addEventListener('click', () => {
            this.savedProfiles[1] = { ...this.trainingAlloc };
            alert('Zapisano Profil 2');
        });
        document.getElementById('save-profile3').addEventListener('click', () => {
            this.savedProfiles[2] = { ...this.trainingAlloc };
            alert('Zapisano Profil 3');
        });
        document.getElementById('load-profile1').addEventListener('click', () => {
            let p = this.savedProfiles[0];
            document.getElementById('range-spd').value = p.spd;
            document.getElementById('range-str').value = p.str;
            document.getElementById('range-tec').value = p.tec;
            updateSlidersInner();
        });
        document.getElementById('load-profile2').addEventListener('click', () => {
            let p = this.savedProfiles[1];
            document.getElementById('range-spd').value = p.spd;
            document.getElementById('range-str').value = p.str;
            document.getElementById('range-tec').value = p.tec;
            updateSlidersInner();
        });
        document.getElementById('load-profile3').addEventListener('click', () => {
            let p = this.savedProfiles[2];
            document.getElementById('range-spd').value = p.spd;
            document.getElementById('range-str').value = p.str;
            document.getElementById('range-tec').value = p.tec;
            updateSlidersInner();
        });

        // Przycisk treningu
        document.getElementById('do-training').addEventListener('click', () => this.performTraining());

        // Powroty
        document.getElementById('back-to-menu').addEventListener('click', () => this.showScreen('main-menu'));
        document.getElementById('back-menu').addEventListener('click', () => this.showScreen('main-menu'));
        document.getElementById('back-menu-club').addEventListener('click', () => this.showScreen('main-menu'));
        document.getElementById('back-menu-records').addEventListener('click', () => this.showScreen('main-menu'));
        document.getElementById('back-menu-achievements').addEventListener('click', () => this.showScreen('main-menu'));
        document.getElementById('back-from-comp').addEventListener('click', () => this.showScreen('main-menu'));
        document.getElementById('back-from-champ').addEventListener('click', () => {
            if (confirm('Przerwać mistrzostwa?')) this.showScreen('main-menu');
        });

        // Obozy
        document.getElementById('camp-train-btn').addEventListener('click', () => {
            if (this.season.phase === 'preparation' && this.season.prepCampLeft > 0) this.useCamp('prep');
            else if (this.season.phase === 'competition' && this.season.prepCampLeft > 0) this.useCamp('prep');
            else alert('Brak obozów treningowych');
        });
        document.getElementById('camp-meet-btn').addEventListener('click', () => {
            if (this.season.phase === 'competition' && this.season.compCampLeft > 0) this.useCamp('comp');
            else alert('Brak obozów startowych');
        });

        // Zakupy w centrum
        const buyUpgrade = (stat) => {
            let baseCost = 100 * Math.pow(2, this.upgrades[stat + 'Level'] - 1);
            let eff = this.upgrades.efficiencyLevel;
            let cost = Math.floor(baseCost / (2 * eff));
            if (this.player.money < cost) { alert('Za mało pieniędzy'); return; }
            this.player.money -= cost;
            this.player.totalSpent += cost;
            this.upgrades[stat + 'Level']++;
            this.saveGame();
            this.updateUI();
        };
        document.getElementById('buy-spd').addEventListener('click', () => buyUpgrade('speed'));
        document.getElementById('buy-str').addEventListener('click', () => buyUpgrade('strength'));
        document.getElementById('buy-tec').addEventListener('click', () => buyUpgrade('tech'));

        document.getElementById('buy-vers').addEventListener('click', () => {
            let cost = 500 * Math.pow(2, this.upgrades.versatileLevel - 1);
            if (this.player.money < cost) { alert('Za mało'); return; }
            this.player.money -= cost;
            this.player.totalSpent += cost;
            this.upgrades.versatileLevel++;
            this.saveGame();
            this.updateUI();
        });

        document.getElementById('buy-eff').addEventListener('click', () => {
            let cost = 1000 * Math.pow(2.5, this.upgrades.efficiencyLevel - 1);
            if (this.player.money < cost) { alert('Za mało'); return; }
            this.player.money -= cost;
            this.player.totalSpent += cost;
            this.upgrades.efficiencyLevel++;
            this.saveGame();
            this.updateUI();
        });

        document.getElementById('buy-super').addEventListener('click', () => {
            let cost = 5000 * Math.pow(1.5, this.upgrades.supercompLevel - 1);
            if (this.player.money < cost) { alert('Za mało'); return; }
            this.player.money -= cost;
            this.player.totalSpent += cost;
            this.upgrades.supercompLevel++;
            this.saveGame();
            this.updateUI();
        });

        document.getElementById('buy-spec').addEventListener('click', () => {
            if (!this.permanentBonuses.specializationUnlocked) { alert('Najpierw odblokuj specjalizację za punkty chwały!'); return; }
            let cost = 5000 * Math.pow(2, this.permanentBonuses.specializationLevel);
            if (this.player.money < cost) { alert('Za mało pieniędzy'); return; }
            this.player.money -= cost;
            this.player.totalSpent += cost;
            this.permanentBonuses.specializationLevel++;
            this.saveGame();
            this.updateUI();
        });

        // Ulepszenia klubu
        document.getElementById('upgrade-hq').addEventListener('click', () => {
            let cost = 1000 + (this.club.hqLevel - 1) * 500;
            if (this.player.money < cost) { alert('Za mało'); return; }
            this.player.money -= cost;
            this.player.totalSpent += cost;
            this.club.hqLevel++;
            this.saveGame();
            this.updateUI();
        });
        document.getElementById('upgrade-stadium').addEventListener('click', () => {
            let cost = Math.floor(1000 * Math.pow(1.1, this.club.stadiumLevel - 1));
            if (this.player.money < cost) { alert('Za mało'); return; }
            this.player.money -= cost;
            this.player.totalSpent += cost;
            this.club.stadiumLevel++;
            this.saveGame();
            this.updateUI();
        });
        document.getElementById('upgrade-regen').addEventListener('click', () => {
            let cost = 1000 * Math.pow(2, this.club.regenLevel - 1);
            if (this.player.money < cost) { alert('Za mało'); return; }
            this.player.money -= cost;
            this.player.totalSpent += cost;
            this.club.regenLevel++;
            this.saveGame();
            this.updateUI();
        });
        document.getElementById('upgrade-scout').addEventListener('click', () => {
            let cost = 100 * Math.pow(1.5, this.club.scoutLevel - 1);
            if (this.player.money < cost) { alert('Za mało'); return; }
            this.player.money -= cost;
            this.player.totalSpent += cost;
            this.club.scoutLevel++;
            this.saveGame();
            this.updateUI();
        });
        document.getElementById('upgrade-hotel').addEventListener('click', () => {
            let cost = 10000 * Math.pow(1.75, this.club.hotelLevel - 1);
            if (this.player.money < cost) { alert('Za mało'); return; }
            this.player.money -= cost;
            this.player.totalSpent += cost;
            this.club.hotelLevel++;
            this.saveGame();
            this.updateUI();
        });

        // Przycisk następnej fazy
        document.getElementById('next-phase-btn').addEventListener('click', () => {
            if (this.season.phase === 'competition' && this.season.compMeetsLeft > 0) {
                this.showScreen('competition-screen');
                document.getElementById('comp-details').innerHTML = 'Liga: ' + this.player.league + ', pozostało ' + this.season.compMeetsLeft + ' startów';
                document.getElementById('comp-result').innerHTML = '';
                document.getElementById('wind-info-comp').innerHTML = '';
            } else {
                this.nextPhase();
            }
        });

        // Symulacja zawodów
        document.getElementById('simulate-competition').addEventListener('click', () => {
            if (this.season.phase !== 'competition' || this.season.compMeetsLeft <= 0) {
                alert('Brak zaplanowanych zawodów w tej fazie');
                this.showScreen('main-menu');
                return;
            }
            this.runCompetition();
            if (this.season.compMeetsLeft <= 0) {
                document.getElementById('back-from-comp').click();
            }
        });

        // Mistrzostwa – zabezpieczenie przed wielokrotnym kliknięciem
        document.getElementById('champ-jump-btn').addEventListener('click', () => {
            const btn = document.getElementById('champ-jump-btn');
            if (btn.disabled) return;
            btn.disabled = true;
            this.makeAllJumps();
        });

        // Udostępnij i reset
        document.getElementById('share-stats-btn').addEventListener('click', () => {
            let nick = this.player.nick || 'Anonim';
            let text = `📊 Statystyki gracza ${nick}:\n`;
            text += `🏅 Rekord życiowy: ${this.player.record.toFixed(2)} m\n`;
            text += `📋 Liga: ${this.player.league}\n`;
            text += `🇵🇱 MP: 🥇${this.medalsDetail.mp.gold} 🥈${this.medalsDetail.mp.silver} 🥉${this.medalsDetail.mp.bronze}\n`;
            text += `🇪🇺 ME: 🥇${this.medalsDetail.eu.gold} 🥈${this.medalsDetail.eu.silver} 🥉${this.medalsDetail.eu.bronze}\n`;
            text += `🌍 MŚ: 🥇${this.medalsDetail.wc.gold} 🥈${this.medalsDetail.wc.silver} 🥉${this.medalsDetail.wc.bronze}\n`;
            text += `🥇 IO: 🥇${this.medalsDetail.olympic.gold} 🥈${this.medalsDetail.olympic.silver} 🥉${this.medalsDetail.olympic.bronze}\n`;
            text += `✨ Punkty Chwały: ${this.gloryPoints}`;
            navigator.clipboard.writeText(text).then(() => {
                alert('Statystyki skopiowane do schowka!');
            }).catch(() => {
                alert('Nie udało się skopiować. Oto tekst:\n' + text);
            });
        });

        document.getElementById('reset-game-btn').addEventListener('click', () => this.resetGame());

        // Powrót do wyboru konkurencji
        document.getElementById('back-to-choose').addEventListener('click', () => {
            window.location.href = 'index.html';
        });

        // Bonusy i osiągnięcia
        document.getElementById('show-bonuses-btn').addEventListener('click', () => this.showScreen('bonuses-screen'));
        document.getElementById('back-to-achievements').addEventListener('click', () => this.showScreen('achievements-screen'));

        // Inicjalne ustawienie suwaków
        document.getElementById('range-spd').value = this.trainingAlloc.spd;
        document.getElementById('range-str').value = this.trainingAlloc.str;
        document.getElementById('range-tec').value = this.trainingAlloc.tec;
        updateSlidersInner();
    }
}