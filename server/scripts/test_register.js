
const testRegister = async () => {
    try {
        const response = await fetch("http://localhost:3000/api/v1/auth/register", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name: "Kissu",
                email: "kissu@gmail.com",
                password: "1234569"
            })
        });

        const data = await response.json();
        console.log("Response Status:", response.status);
        console.log("Response Data:", JSON.stringify(data, null, 2));

        if (data.message && data.message.includes("IncomingMessage")) {
            console.error("❌ FAILED: The property assignment error still persists!");
        } else {
            console.log("✅ SUCCESS: The property assignment error is GONE!");
        }
    } catch (error) {
        console.error("❌ Error during test:", error.message);
    }
};

testRegister();
