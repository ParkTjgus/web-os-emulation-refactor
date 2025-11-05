import { createBrowserRouter } from 'react-router-dom';
import { Desktop } from '@/pages/Desktop';

const router = createBrowserRouter([
	{
		path: '/',
		element: <Desktop />,
	},
	{
		path: '*',
		element: <></>,
	},
]);

export default router;
