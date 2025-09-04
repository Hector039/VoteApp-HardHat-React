// SPDX-License-Identifier: MIT
pragma solidity 0.8.0;

contract Vote {
    //variables

    ///voters
    mapping(address => bool) public isRegistered;
    address[] public isRegisteredAddresses;
    mapping(address => bool) public isApproved;
    address[] public isApprovedAddresses;
    mapping(address => bool) public asVoted;
    address[] public asVotedAddresses;

    ///candidates
    struct Candidate { string name; uint votes; bool exists; }
    mapping (uint => Candidate) public candidates;
    uint public candidatesCount;
    

    ///votation status
    enum VotationStatus { CLOSED, OPEN, ENDED }
    VotationStatus public votationStatus;

    address public admin;
    uint public totalVotes;

    //events
    event VotationStatusChanged(VotationStatus newStatus);
    event NewCandidate(string name);
    event VoteCasted(address candidate, uint totalVotes);

    //constructor
    constructor(address _adminAddress) {
        admin = _adminAddress;
        votationStatus = VotationStatus.CLOSED;
    }

    modifier onlyAdmin() {
        require(msg.sender == admin, "onlyAdmin: only admin can call this function");
        _;
    }

    //functions

    function getVotationStatus() public view returns (uint) {
        return uint(votationStatus);
    }
        
    function requestToVote() public {
        require(votationStatus == VotationStatus.CLOSED, "Votation should be closed to register");
        require(!isRegistered[msg.sender], "You are already registered");
        isRegistered[msg.sender] = true;
        isRegisteredAddresses.push(msg.sender);
        // Admin must approve the voter later
    }

    function approveVoter(address _voter) public onlyAdmin {
        require(isRegistered[_voter], "Voter is not registered");
        isApproved[_voter] = true;
        isApprovedAddresses.push(_voter);
    }

    function startVotation() onlyAdmin public returns (uint) {
        require(votationStatus == VotationStatus.CLOSED, "Votation should be closed to start it");
        votationStatus = VotationStatus.OPEN;
        emit VotationStatusChanged(votationStatus);
        return uint(votationStatus);
    }

    function endVotation() onlyAdmin public returns (uint) {
        require(votationStatus == VotationStatus.OPEN, "Votation should be open to end it");
        votationStatus = VotationStatus.ENDED;
        emit VotationStatusChanged(votationStatus);
        return uint(votationStatus);
    }

    function addCandidate(string memory _name) onlyAdmin public {
        require(votationStatus == VotationStatus.CLOSED, "Votation should be closed to add candidates");
        for (uint i = 0; i < candidatesCount; i++) {
            if (candidates[i].exists && keccak256(abi.encodePacked(candidates[i].name)) == keccak256(abi.encodePacked(_name))) {
                require(false, "Candidate already registered");                
            }
        }
        candidates[candidatesCount] = Candidate(_name, 0, true);
        candidatesCount++;
        emit NewCandidate(_name);
    }

    function vote(uint _candidate) public {
        require(votationStatus == VotationStatus.OPEN, "Votation should be open to cast votes");
        require(isApproved[msg.sender], "You are not approved to vote");
        require(!asVoted[msg.sender], "You have already voted");
        candidates[_candidate].votes++;
        asVoted[msg.sender] = true;
        asVotedAddresses.push(msg.sender);
        totalVotes++;
        emit VoteCasted(msg.sender, candidates[_candidate].votes);
    }

    function getFinalVotes() public view returns (Candidate[] memory) {
    require(votationStatus == VotationStatus.ENDED, "Votation should be ended");
    Candidate[] memory result = new Candidate[](candidatesCount);
    for (uint i = 0; i < candidatesCount; i++) {
        result[i] = candidates[i];
    }
    return result;
}
    function reset() onlyAdmin public {
        require(votationStatus == VotationStatus.ENDED, "Votation should be ended to reset it");
        for (uint i = 0; i < candidatesCount; i++) {
            delete candidates[i];
        }
        candidatesCount = 0;
        votationStatus = VotationStatus.CLOSED;
        totalVotes = 0;
        
        for (uint i = 0; i < asVotedAddresses.length; i++) {
            delete asVoted[asVotedAddresses[i]];
        }
        delete asVotedAddresses;

        for (uint i = 0; i < isApprovedAddresses.length; i++) {
            delete isApproved[isApprovedAddresses[i]];
        }
        delete isApprovedAddresses;

        for (uint i = 0; i < isRegisteredAddresses.length; i++) {
            delete isRegistered[isRegisteredAddresses[i]];
        }
        delete isRegisteredAddresses;

        emit VotationStatusChanged(votationStatus);
    }
}