import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";
import { network } from "hardhat";

const { ethers } = await network.connect({
	network: "hardhatOp",
	chainType: "op",
});

const [sender] = await ethers.getSigners();
console.log("Sender address:", sender.address);

export default buildModule("VoteModule", (m) => {
	const vote = m.contract("Vote", [sender.address]);
	return { vote };
});
