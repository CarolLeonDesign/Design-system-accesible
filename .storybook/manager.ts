import { addons } from 'storybook/manager-api';
import { managerTheme } from './theme';
import './addons/screen-reader/manager';
import './addons/tokens/manager';

addons.setConfig({ theme: managerTheme });
