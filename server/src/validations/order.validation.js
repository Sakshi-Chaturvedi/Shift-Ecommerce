import Joi from "joi";

export const newOrderSchema = Joi.object({
    shippingInfo: Joi.object({
        address: Joi.string().required(),
        city: Joi.string().required(),
        state: Joi.string().required(),
        country: Joi.string().required(),
        pinCode: Joi.alternatives().try(Joi.string(), Joi.number()).required(),
        phoneNo: Joi.alternatives().try(Joi.string(), Joi.number()).required(),
    }).required(),

    orderItems: Joi.array()
        .items(
            Joi.object({
                name: Joi.string().required(),
                price: Joi.number().required(),
                quantity: Joi.number().min(1).required(),
                image: Joi.string().required(),
                product: Joi.string().required(),
            })
        )
        .min(1)
        .required(),

    itemsPrice: Joi.number().required(),
    taxPrice: Joi.number().required(),
    shippingPrice: Joi.number().required(),
    totalPrice: Joi.number().required(),
});

export const updateOrderStatusSchema = Joi.object({
    orderStatus: Joi.string()
        .valid("pending", "processing", "shipped", "out for delivery", "delivered", "cancelled")
        .required(),
});