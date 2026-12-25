// Product categories
const categories = [
    'electrical',
    'mechanical',
    'pneumatic',
    'fasteners',
    'chemicals',
    'consumables',
    'other',
];

// Article number prefixes based on product category
const categoryPrefixes = {
    electrical: 'EL',
    mechanical: 'ME',
    pneumatic: 'PN',
    fasteners: 'FA',
    chemicals: 'CH',
    consumables: 'CO',
    other: 'OT',
};

// Storage locations
const locations = [
    'A-01', 'A-02', 'A-03', 'A-04', 'A-05',
    'A-06', 'A-07', 'A-08', 'A-09', 'A-10',

    'B-01', 'B-02', 'B-03', 'B-04', 'B-05',
    'B-06', 'B-07', 'B-08', 'B-09', 'B-10',

    'C-01', 'C-02', 'C-03', 'C-04', 'C-05',
    'C-06', 'C-07', 'C-08', 'C-09', 'C-10',

    'D-01', 'D-02', 'D-03', 'D-04', 'D-05',

    'V-01', 'V-02', 'V-03', 'V-04', 'V-05',
];

// Material withdrawal classes
const withdrawalClasses = [
    'direct',
    'warehouse',
    'approval',
];

module.exports = {
    categories,
    locations,
    withdrawalClasses,
    categoryPrefixes,
};