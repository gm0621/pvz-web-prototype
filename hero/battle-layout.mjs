// Battlefields with extra fronts. Routine travel, diplomacy and camp tasks
// stay at three fronts even in later chapters.
const widerFronts={
 31:4,35:4,40:4,45:4,
 47:5,51:4,57:5,60:4,62:5,69:4,73:4,74:5,
 79:4,80:5,87:4,97:4,98:4,99:4,106:4,111:4,
 119:4,122:4,124:5,125:5,128:4,138:4,141:5,165:5,166:4,170:4
};

export const stageLaneCount=level=>widerFronts[level]??3;
