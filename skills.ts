import type {Player} from './combat'
export const styles=['БАЗА','НАТИСК','ЗАЩИТА','ИМПУЛЬС']
export const milestones=[
 ['Каскад +8','Воздух +12','Удар +6','Финиш +30'],
 ['Блок +5 т.','Щит за блок','Лечение +6','Ответ +22'],
 ['Заряд +4','Супер за 40','Заряд +10','Щит дуэта']
]
// Preview presets and career choices share the combat implementation.
export function equip(p:Player,branch:number,leaf:number){
 p.path=branch
 p.mastery=p.level>=6?leaf:0
}
