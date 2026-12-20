import i18next from '../../i18n';

const {t} = i18next;

const others = [
  {
    name: 'custom_turn_mode',
    type: 'radio',
    title: t('TURN mode'),
    description: t('TURN mode description'),
    data: [
      {value: 'always', text: t('Always (parallel)')},
      {value: 'fallback', text: t('Only after direct fails')},
      {value: 'off', text: t('Disable')},
    ],
  },
  {
    name: 'custom_turn_url',
    type: 'text',
    title: t('Custom TURN URL'),
    description: t('Custom TURN URL description'),
  },
  {
    name: 'custom_turn_username',
    type: 'text',
    title: t('Custom TURN username'),
    description: t('Custom TURN username description'),
  },
  {
    name: 'custom_turn_credential',
    type: 'text',
    title: t('Custom TURN credential'),
    description: t('Custom TURN credential description'),
  },
];

export default others;
