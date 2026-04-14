exports.handler = async (event) => {
  const respond = (status, body) => ({
    statusCode: status,
    headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' },
    body: JSON.stringify(body)
  });

  try {
    await connectDB();

    const users = await users.find({ welcomeEmailSent: false });
    console.log(`Found ${users.length} user(s) missing welcome email`);

    if (users.length === 0) {
      return respond(200, { message: 'All users have received welcome emails', processed: 0 });
    }

    const results = await Promise.allSettled(
      users.map(async (user) => {
        await sendWelcomeEmail(user.email);
        await User.updateOne({ _id: user._id }, { welcomeEmailSent: true });
        console.log(`Welcome email sent to ${user.email}`);
        return user.email;
      })
    );

    const succeeded = results.filter(r => r.status === 'fulfilled').map(r => r.value);
    const failed    = results.filter(r => r.status === 'rejected');

    if (failed.length) {
      console.error(`${failed.length} email(s) failed:`, failed.map(f => f.reason));
    }

    return respond(200, {
      message:   `Processed ${users.length} user(s)`,
      succeeded: succeeded,
      failed:    failed.length
    });
  } catch (err) {
    console.error('Email checker error:', err);
    return respond(500, { message: 'Internal server error' });
  }
};