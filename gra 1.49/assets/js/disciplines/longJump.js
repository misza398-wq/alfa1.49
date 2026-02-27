// assets/js/disciplines/longJump.js
export const longJumpConfig = {
    name: 'Skok w dal',

    leagueRanges: {
        5: [4.8, 6.5],
        4: [6.3, 7.1],
        3: [6.9, 7.6],
        2: [7.4, 8.1],
        1: [7.9, 8.9]
    },

    championshipRanges: {
        mp: [6.8, 8.10],
        eu: [7.5, 8.50],
        wc: [7.8, 8.90],
        olympic: [7.8, 8.90]
    },

    calculateBaseResult: function(spd, str, tec, age) {
        let weighted = spd * 0.38 + str * 0.32 + tec * 0.30;
        let base = 6.0 + (weighted - 10) * (3.0 / 90.0);
        if (spd + str + tec === 0) base = 4.0;

        const totalStat = spd + str + tec;
        const curr = totalStat > 0 ? [spd / totalStat * 100, str / totalStat * 100, tec / totalStat * 100] : [33, 33, 34];
        const opt = [38, 32, 30];
        let dev = 0;
        for (let i = 0; i < 3; i++) dev += Math.abs(curr[i] - opt[i]);
        dev /= 100;
        let penalty = dev * 0.6;
        base -= penalty;

        if (age > 28) {
            base -= (age - 28) * 0.35;
        }
        return Math.max(4.0, base);
    },

    getJumpRange: function(spd, str, tec) {
        const base = this.calculateBaseResult(spd, str, tec, 20);
        const totalStat = spd + str + tec;
        const curr = totalStat > 0 ? [spd / totalStat * 100, str / totalStat * 100, tec / totalStat * 100] : [33, 33, 34];
        const opt = [38, 32, 30];
        let dev = 0;
        for (let i = 0; i < 3; i++) dev += Math.abs(curr[i] - opt[i]);
        let spread = 0.1 + dev * 0.006;
        let min = base - spread / 2;
        let max = base + spread / 2;
        return { min, max, base };
    },

    generateWind: function(meetType = 'league') {
        let min = -2, max = 2;
        if (meetType !== 'league') {
            let rand = Math.random();
            if (rand < 0.3) { min = -1.5; max = 0.5; }
            else if (rand < 0.6) { min = 0.5; max = 1.8; }
            else if (rand < 0.8) { min = -2.0; max = -0.2; }
            else { min = -1.0; max = 2.0; }
        } else {
            let r = Math.random();
            if (r < 0.25) { min = -2; max = 0; }
            else if (r < 0.5) { min = 0; max = 2; }
            else if (r < 0.75) { min = -1; max = 1; }
            else { min = -2; max = 2; }
        }
        let wind = min + Math.random() * (max - min);
        return Math.round(wind * 10) / 10;
    }
};