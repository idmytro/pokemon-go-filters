// Поисковые термины Pokemon Go (английский клиент).
// Внутри группы варианты объединяются через `join`, группы между собой — через `&`.
// В игре `,` (ИЛИ) имеет приоритет над `&` (И), поэтому скобки не нужны.
export const groups = [
	{
		title: 'Оценка',
		join: ',',
		options: [
			{ term: '4*', label: '4★ (100%)' },
			{ term: '3*', label: '3★' },
			{ term: '2*', label: '2★' },
			{ term: '1*', label: '1★' },
			{ term: '0*', label: '0★' }
		]
	},
	{
		title: 'Особенности',
		join: ',',
		options: [
			{ term: 'shiny', label: 'Шайни' },
			{ term: 'lucky', label: 'Счастливые' },
			{ term: 'shadow', label: 'Теневые' },
			{ term: 'purified', label: 'Очищенные' },
			{ term: 'costume', label: 'В костюмах' }
		]
	},
	{
		title: 'Редкость',
		join: ',',
		options: [
			{ term: 'legendary', label: 'Легендарные' },
			{ term: 'mythical', label: 'Мифические' },
			{ term: 'ultrabeast', label: 'Ультрачудовища' }
		]
	},
	{
		title: 'Исключить',
		join: '&',
		options: [
			{ term: '!favorite', label: 'Избранные' },
			{ term: '!shiny', label: 'Шайни' },
			{ term: '!legendary', label: 'Легендарные' },
			{ term: '!mythical', label: 'Мифические' },
			{ term: '!traded', label: 'Обменянные' },
			{ term: '!4*', label: '4★' }
		]
	}
];

export function buildQuery(selected: string[]): string {
	return groups
		.map((g) =>
			g.options
				.map((o) => o.term)
				.filter((term) => selected.includes(term))
				.join(g.join)
		)
		.filter(Boolean)
		.join('&');
}
