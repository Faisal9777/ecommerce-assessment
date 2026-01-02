import { Router } from 'express';
import { authRouter } from './modules/auth.js';
import { productsRouter } from './modules/products.js';
import { adminProductsRouter } from './modules/adminProducts.js';
import { ordersRouter } from './modules/orders.js';
import { meRouter } from './modules/me.js';
import { categoriesRouter } from './modules/categories.js';

export const apiRouter = Router();

apiRouter.use('/auth', authRouter);
apiRouter.use('/products', productsRouter);
apiRouter.use('/admin/products', adminProductsRouter);
apiRouter.use('/orders', ordersRouter);
apiRouter.use('/me', meRouter);
apiRouter.use('/categories', categoriesRouter);
